import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

// Delete a specific license key
export async function DELETE(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: licenseId } = params;

    if (!licenseId) {
      return Response.json({ error: "License ID is required" }, { status: 400 });
    }

    // Verify user owns the application that contains this license
    const [license] = await sql`
      SELECT l.id, l.application_id 
      FROM licenses l
      JOIN applications a ON l.application_id = a.id
      WHERE l.id = ${licenseId} AND a.owner_id = ${session.user.id}
    `;

    if (!license) {
      return Response.json({ error: "License not found or access denied" }, { status: 404 });
    }

    // Delete the license
    await sql`DELETE FROM licenses WHERE id = ${licenseId}`;

    return Response.json({ message: "License deleted successfully" });
  } catch (error) {
    console.error("Error deleting license:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

// Get a specific license key
export async function GET(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: licenseId } = params;

    if (!licenseId) {
      return Response.json({ error: "License ID is required" }, { status: 400 });
    }

    // Verify user owns the application that contains this license
    const [license] = await sql`
      SELECT 
        l.id,
        l.license_key,
        l.expires_at,
        l.created_at,
        l.is_used,
        l.used_at,
        l.used_by,
        l.max_uses,
        l.current_uses,
        au.username as used_by_username,
        au.hwid as used_by_hwid,
        a.name as application_name
      FROM licenses l
      JOIN applications a ON l.application_id = a.id
      LEFT JOIN app_users au ON l.used_by = au.hwid AND l.application_id = au.application_id
      WHERE l.id = ${licenseId} AND a.owner_id = ${session.user.id}
    `;

    if (!license) {
      return Response.json({ error: "License not found or access denied" }, { status: 404 });
    }

    return Response.json(license);
  } catch (error) {
    console.error("Error fetching license:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}