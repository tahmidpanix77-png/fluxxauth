import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

// Delete a specific user
export async function DELETE(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: userId } = params;

    if (!userId) {
      return Response.json({ error: "User ID is required" }, { status: 400 });
    }

    // Verify user owns the application that contains this user
    const [user] = await sql`
      SELECT au.id, au.application_id 
      FROM app_users au
      JOIN applications a ON au.application_id = a.id
      WHERE au.id = ${userId} AND a.owner_id = ${session.user.id}
    `;

    if (!user) {
      return Response.json({ error: "User not found or access denied" }, { status: 404 });
    }

    // Delete associated auth account first
    await sql`
      DELETE FROM auth_accounts 
      WHERE "userId" = ${userId} AND provider = 'app-auth'
    `;

    // Delete the user
    await sql`DELETE FROM app_users WHERE id = ${userId}`;

    return Response.json({ message: "User deleted successfully" });
  } catch (error) {
    console.error("Error deleting user:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

// Get a specific user
export async function GET(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: userId } = params;

    if (!userId) {
      return Response.json({ error: "User ID is required" }, { status: 400 });
    }

    // Verify user owns the application that contains this user
    const [user] = await sql`
      SELECT 
        au.id,
        au.username,
        au.hwid,
        au.expires_at,
        au.is_active,
        au.created_at,
        au.last_login,
        au.ip_address,
        l.license_key,
        a.name as application_name
      FROM app_users au
      JOIN applications a ON au.application_id = a.id
      LEFT JOIN licenses l ON au.license_id = l.id
      WHERE au.id = ${userId} AND a.owner_id = ${session.user.id}
    `;

    if (!user) {
      return Response.json({ error: "User not found or access denied" }, { status: 404 });
    }

    return Response.json(user);
  } catch (error) {
    console.error("Error fetching user:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}