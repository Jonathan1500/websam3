import { NextRequest } from "next/server";
import { z } from "zod";
import {
  getBlockedIPs,
  manuallyBlockIP,
  unblockIP,
  getSecurityStats,
} from "@/lib/ip-blocklist";
import { getAllCircuits, resetCircuit } from "@/lib/circuit-breaker";
import { getSecurityLog } from "@/lib/security-logger";
import { requireAdminAal2 } from "@/lib/admin-auth";

const BlockIPSchema = z.object({
  ip: z.string().regex(/^(\d{1,3}\.){3}\d{1,3}$/, "Invalid IP format"),
  reason: z.string().min(1).max(200),
});

const UnblockIPSchema = z.object({
  ip: z.string().regex(/^(\d{1,3}\.){3}\d{1,3}$/, "Invalid IP format"),
});

const ResetCircuitSchema = z.object({
  key: z.string().min(1),
});

/** Misma protección que el resto del panel: sesión admin con 2FA (AAL2). */
async function guard(): Promise<Response | null> {
  const { error } = await requireAdminAal2();
  return error ?? null;
}

export async function GET(request: NextRequest) {
  const denied = await guard();
  if (denied) return denied;

  const { searchParams } = new URL(request.url);
  const action = searchParams.get("action");

  switch (action) {
    case "blocked-ips":
      return Response.json({ blockedIPs: getBlockedIPs() });
    
    case "stats":
      return Response.json(getSecurityStats());
    
    case "logs":
      const limit = parseInt(searchParams.get("limit") || "50");
      return Response.json({ logs: getSecurityLog(limit) });
    
    case "circuits":
      return Response.json({ circuits: getAllCircuits() });
    
    default:
      return Response.json({
        stats: getSecurityStats(),
        blockedIPs: getBlockedIPs(),
        circuits: getAllCircuits(),
        logs: getSecurityLog(20),
      });
  }
}

export async function POST(request: NextRequest) {
  const denied = await guard();
  if (denied) return denied;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { action } = body as { action?: string };

  switch (action) {
    case "block-ip": {
      const result = BlockIPSchema.safeParse(body);
      if (!result.success) {
        return Response.json(
          { error: "Invalid data", details: result.error.flatten() },
          { status: 400 }
        );
      }
      manuallyBlockIP(result.data.ip, result.data.reason);
      return Response.json({ success: true, message: `IP ${result.data.ip} blocked` });
    }

    case "unblock-ip": {
      const result = UnblockIPSchema.safeParse(body);
      if (!result.success) {
        return Response.json(
          { error: "Invalid data", details: result.error.flatten() },
          { status: 400 }
        );
      }
      const removed = unblockIP(result.data.ip);
      return Response.json({
        success: true,
        message: removed
          ? `IP ${result.data.ip} unblocked`
          : `IP ${result.data.ip} was not blocked`,
      });
    }

    case "reset-circuit": {
      const result = ResetCircuitSchema.safeParse(body);
      if (!result.success) {
        return Response.json(
          { error: "Invalid data", details: result.error.flatten() },
          { status: 400 }
        );
      }
      resetCircuit(result.data.key);
      return Response.json({
        success: true,
        message: `Circuit ${result.data.key} reset`,
      });
    }

    default:
      return Response.json({ error: "Unknown action" }, { status: 400 });
  }
}