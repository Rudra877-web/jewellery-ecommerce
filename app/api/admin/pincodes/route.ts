import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { checkAdminSession } from '@/lib/admin-auth';
import { lookupPincode, canonicalStateName } from '@/lib/pincode';

export async function GET(req: NextRequest) {
  try {
    const isAdmin = await checkAdminSession();
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized: Admin session required' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search')?.trim() || '';
    const typeFilter = searchParams.get('type') || '';

    const settings = await prisma.adminSettings.findUnique({
      where: { id: 'default' },
    });

    const whereClause: Record<string, unknown> = {};
    if (typeFilter && (typeFilter === 'BLACKLIST' || typeFilter === 'ALLOWED')) {
      whereClause.type = typeFilter;
    }
    if (search) {
      whereClause.OR = [
        { pincode: { contains: search } },
        { city: { contains: search, mode: 'insensitive' } },
        { state: { contains: search, mode: 'insensitive' } },
        { reason: { contains: search, mode: 'insensitive' } },
      ];
    }

    const rules = await prisma.pincodeRule.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' },
    });

    const stateWhereClause: Record<string, unknown> = {};
    if (typeFilter && (typeFilter === 'BLACKLIST' || typeFilter === 'ALLOWED')) {
      stateWhereClause.type = typeFilter;
    }
    if (search) {
      stateWhereClause.OR = [
        { state: { contains: search, mode: 'insensitive' } },
        { reason: { contains: search, mode: 'insensitive' } },
      ];
    }

    const stateRules = await prisma.stateRule.findMany({
      where: stateWhereClause,
      orderBy: { state: 'asc' },
    });

    const [totalCount, blacklistCount, allowedCount, stateTotalCount, stateBlacklistCount, stateAllowedCount] =
      await Promise.all([
        prisma.pincodeRule.count(),
        prisma.pincodeRule.count({ where: { type: 'BLACKLIST' } }),
        prisma.pincodeRule.count({ where: { type: 'ALLOWED' } }),
        prisma.stateRule.count(),
        prisma.stateRule.count({ where: { type: 'BLACKLIST' } }),
        prisma.stateRule.count({ where: { type: 'ALLOWED' } }),
      ]);

    return NextResponse.json({
      success: true,
      rules,
      stateRules,
      mode: settings?.pincodeMode || 'BLACKLIST',
      stats: {
        total: totalCount,
        blacklist: blacklistCount,
        allowed: allowedCount,
        stateTotal: stateTotalCount,
        stateBlacklist: stateBlacklistCount,
        stateAllowed: stateAllowedCount,
      },
    });
  } catch (error: unknown) {
    console.error('Error fetching pincodes:', error);
    return NextResponse.json({ error: 'Failed to fetch pincode rules' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const isAdmin = await checkAdminSession();
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized: Admin session required' }, { status: 401 });
    }

    const body = await req.json();
    const {
      scope = 'PINCODE',
      pincodes,
      pincode,
      city,
      state,
      states,
      type = 'BLACKLIST',
      reason,
      isActive = true,
    } = body;

    // Handle State Exclusion / Permission Rules (single state or bulk array of states)
    if (scope === 'STATE') {
      const rawStates: string[] = Array.isArray(states)
        ? states
        : typeof state === 'string' && state.trim()
          ? [state]
          : [];

      const cleanedStates = Array.from(
        new Set(rawStates.map((s) => canonicalStateName(String(s))).filter(Boolean))
      );

      if (cleanedStates.length === 0) {
        return NextResponse.json({ error: 'Please select at least one valid State or Union Territory.' }, { status: 400 });
      }

      const normalizedType = type === 'ALLOWED' ? 'ALLOWED' : 'BLACKLIST';
      const defaultReason =
        normalizedType === 'BLACKLIST'
          ? 'State-wide shipping excluded by admin'
          : 'State-wide shipping permitted';

      const savedRules = [];
      for (const st of cleanedStates) {
        const saved = await prisma.stateRule.upsert({
          where: { state: st },
          update: {
            type: normalizedType,
            reason: reason?.trim() || defaultReason,
            isActive: typeof isActive === 'boolean' ? isActive : true,
          },
          create: {
            state: st,
            type: normalizedType,
            reason: reason?.trim() || defaultReason,
            isActive: typeof isActive === 'boolean' ? isActive : true,
          },
        });
        savedRules.push(saved);
      }

      return NextResponse.json({
        success: true,
        message:
          savedRules.length === 1
            ? `State rule for "${savedRules[0].state}" (${normalizedType}) saved successfully.`
            : `Saved ${savedRules.length} state rules (${normalizedType}).`,
        stateRules: savedRules,
      });
    }

    // Handle Bulk Import (array of pincode strings or comma/newline separated list)
    if (Array.isArray(pincodes) || (typeof pincode === 'string' && (pincode.includes(',') || pincode.includes('\n')))) {
      const rawList: string[] = Array.isArray(pincodes)
        ? pincodes
        : pincode.split(/[\r\n,]+/).map((p: string) => p.trim());

      const cleanedPins = Array.from(
        new Set(
          rawList
            .map((p) => p.replace(/\D/g, ''))
            .filter((p) => p.length === 6)
        )
      );

      if (cleanedPins.length === 0) {
        return NextResponse.json(
          { error: 'No valid 6-digit Indian PIN codes found in the import list.' },
          { status: 400 }
        );
      }

      let importedCount = 0;
      for (const pin of cleanedPins) {
        const loc = await lookupPincode(pin);
        await prisma.pincodeRule.upsert({
          where: { pincode: pin },
          update: {
            type,
            reason: reason || 'Imported via Bulk Blacklist Manager',
            isActive,
            city: loc?.city || undefined,
            state: loc?.state || undefined,
          },
          create: {
            pincode: pin,
            city: loc?.city || 'India',
            state: loc?.state || 'State',
            type,
            reason: reason || 'Imported via Bulk Blacklist Manager',
            isActive,
          },
        });
        importedCount++;
      }

      return NextResponse.json({
        success: true,
        message: `Successfully processed and updated ${importedCount} PIN codes.`,
        count: importedCount,
      });
    }

    // Handle Single Pincode Addition
    const cleanPin = (pincode || '').toString().trim().replace(/\D/g, '');
    if (cleanPin.length !== 6) {
      return NextResponse.json({ error: 'Valid 6-digit Indian PIN code is required.' }, { status: 400 });
    }

    const loc = await lookupPincode(cleanPin);

    const rule = await prisma.pincodeRule.upsert({
      where: { pincode: cleanPin },
      update: {
        city: city?.trim() || loc?.city || undefined,
        state: state?.trim() || loc?.state || undefined,
        type,
        reason: reason?.trim() || 'Restricted delivery zone',
        isActive: typeof isActive === 'boolean' ? isActive : true,
      },
      create: {
        pincode: cleanPin,
        city: city?.trim() || loc?.city || 'India',
        state: state?.trim() || loc?.state || 'State',
        type,
        reason: reason?.trim() || 'Restricted delivery zone',
        isActive: typeof isActive === 'boolean' ? isActive : true,
      },
    });

    return NextResponse.json({
      success: true,
      message: `PIN code ${cleanPin} rule saved successfully.`,
      rule,
    });
  } catch (error: unknown) {
    console.error('Error saving pincode rule:', error);
    return NextResponse.json({ error: 'Failed to save pincode rule' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const isAdmin = await checkAdminSession();
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized: Admin session required' }, { status: 401 });
    }

    const body = await req.json();

    // Toggle global mode (BLACKLIST vs WHITELIST)
    if (body.pincodeMode) {
      const mode = body.pincodeMode === 'WHITELIST' ? 'WHITELIST' : 'BLACKLIST';
      await prisma.adminSettings.upsert({
        where: { id: 'default' },
        update: { pincodeMode: mode },
        create: { id: 'default', pincodeMode: mode },
      });
      return NextResponse.json({
        success: true,
        message: `Delivery rule mode updated to ${mode}.`,
        pincodeMode: mode,
      });
    }

    // Update single PIN or State rule status
    const { id, scope = 'PINCODE', isActive, reason, type } = body;
    if (!id) {
      return NextResponse.json({ error: 'Rule ID is required.' }, { status: 400 });
    }

    if (scope === 'STATE') {
      const updatedState = await prisma.stateRule.update({
        where: { id },
        data: {
          isActive: typeof isActive === 'boolean' ? isActive : undefined,
          reason: reason !== undefined ? reason : undefined,
          type: type || undefined,
        },
      });
      return NextResponse.json({
        success: true,
        message: 'State rule updated successfully.',
        stateRule: updatedState,
      });
    }

    const updated = await prisma.pincodeRule.update({
      where: { id },
      data: {
        isActive: typeof isActive === 'boolean' ? isActive : undefined,
        reason: reason !== undefined ? reason : undefined,
        type: type || undefined,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Pincode rule updated successfully.',
      rule: updated,
    });
  } catch (error: unknown) {
    console.error('Error updating pincode rule:', error);
    return NextResponse.json({ error: 'Failed to update pincode rule' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const isAdmin = await checkAdminSession();
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized: Admin session required' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    const scope = searchParams.get('scope') || 'PINCODE';

    if (!id) {
      return NextResponse.json({ error: 'Rule ID is required.' }, { status: 400 });
    }

    if (scope === 'STATE') {
      await prisma.stateRule.delete({ where: { id } });
      return NextResponse.json({
        success: true,
        message: 'State rule deleted successfully.',
      });
    }

    await prisma.pincodeRule.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      message: 'Pincode rule deleted successfully.',
    });
  } catch (error: unknown) {
    console.error('Error deleting pincode rule:', error);
    return NextResponse.json({ error: 'Failed to delete pincode rule' }, { status: 500 });
  }
}
