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
import { safeEqual } from "@/lib/admin-auth";

const AdminAuthSchema = z.object({
  password: z.string(),
});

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

function isAdmin(request: NextRequest): boolean {
  const authHeader = request.headers.get("authorization");
  const adminPassword = process.env.ADMIN_SECURITY_PASSWORD;
  
  if (!adminPassword || !authHeader) {
    return false;
  }
  
  return safeEqual(authHeader, `Bearer ${adminPassword}`);
}

export async function GET(request: NextRequest) {
  if (!isAdmin(request)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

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
  if (!isAdmin(request)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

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