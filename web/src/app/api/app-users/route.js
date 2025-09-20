import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

// Get users for application
export async function GET(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const url = new URL(request.url);
    const application_id = url.searchParams.get('application_id');

    if (!application_id) {
      return Response.json({ error: "Application ID is required" }, { status: 400 });
    }

    // Verify user owns the application
    const [app] = await sql`
      SELECT id FROM applications 
      WHERE id = ${application_id} AND owner_id = ${session.user.id}
    `;

    if (!app) {
      return Response.json({ error: "Application not found or access denied" }, { status: 404 });
    }

    const users = await sql`
      SELECT 
        au.*,
        l.license_key
      FROM app_users au
      LEFT JOIN licenses l ON au.license_id = l.id
      WHERE au.application_id = ${application_id}
      ORDER BY au.created_at DESC
    `;

    return Response.json(users);
  } catch (error) {
    console.error("Error fetching app users:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

// Add new user manually
export async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { 
      application_id, 
      username, 
      hwid, 
      expires_at,
      license_key 
    } = body;

    if (!application_id || !hwid) {
      return Response.json({ 
        error: "Application ID and HWID are required" 
      }, { status: 400 });
    }

    // Verify user owns the application
    const [app] = await sql`
      SELECT id FROM applications 
      WHERE id = ${application_id} AND owner_id = ${session.user.id}
    `;

    if (!app) {
      return Response.json({ error: "Application not found or access denied" }, { status: 404 });
    }

    // Check if user with this HWID already exists for this application
    const [existing] = await sql`
      SELECT id FROM app_users 
      WHERE application_id = ${application_id} AND hwid = ${hwid}
    `;

    if (existing) {
      return Response.json({ 
        error: "User with this HWID already exists for this application" 
      }, { status: 400 });
    }

    let license_id = null;
    if (license_key) {
      const [license] = await sql`
        SELECT id FROM licenses 
        WHERE application_id = ${application_id} AND license_key = ${license_key}
      `;
      license_id = license?.id || null;
    }

    const [user] = await sql`
      INSERT INTO app_users (
        application_id, 
        username, 
        hwid, 
        license_id, 
        expires_at
      )
      VALUES (
        ${application_id}, 
        ${username || null}, 
        ${hwid}, 
        ${license_id}, 
        ${expires_at || null}
      )
      RETURNING *
    `;

    return Response.json(user);
  } catch (error) {
    console.error("Error creating app user:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

// Delete user
export async function DELETE(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const url = new URL(request.url);
    const user_id = url.searchParams.get('user_id');
    const application_id = url.searchParams.get('application_id');

    if (!user_id || !application_id) {
      return Response.json({ 
        error: "User ID and Application ID are required" 
      }, { status: 400 });
    }

    // Verify user owns the application
    const [app] = await sql`
      SELECT id FROM applications 
      WHERE id = ${application_id} AND owner_id = ${session.user.id}
    `;

    if (!app) {
      return Response.json({ error: "Application not found or access denied" }, { status: 404 });
    }

    await sql`
      DELETE FROM app_users 
      WHERE id = ${user_id} AND application_id = ${application_id}
    `;

    return Response.json({ message: "User deleted successfully" });
  } catch (error) {
    console.error("Error deleting app user:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}