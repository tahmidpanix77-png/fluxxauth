import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

// Generate random key
function generateRandomKey(length = 16) {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let result = "";
  for (let i = 0; i < length; i++) {
    if (i > 0 && i % 4 === 0) result += "-";
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

// Create new license keys
export async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const {
      application_id,
      count = 1,
      expires_at,
      custom_keys = [],
      mode = "random", // 'random' or 'custom'
    } = body;

    if (!application_id) {
      return Response.json(
        { error: "Application ID is required" },
        { status: 400 },
      );
    }

    // Verify user owns the application
    const [app] = await sql`
      SELECT id FROM applications 
      WHERE id = ${application_id} AND owner_id = ${session.user.id}
    `;

    if (!app) {
      return Response.json(
        { error: "Application not found or access denied" },
        { status: 404 },
      );
    }

    const licenses = [];

    if (mode === "custom" && custom_keys.length > 0) {
      // Generate custom keys
      for (const customKey of custom_keys) {
        if (!customKey) continue;

        // Check if key already exists for this application
        const [existing] = await sql`
          SELECT id FROM licenses 
          WHERE application_id = ${application_id} AND license_key = ${customKey}
        `;

        if (existing) {
          return Response.json(
            {
              error: `Key "${customKey}" already exists for this application`,
            },
            { status: 400 },
          );
        }

        const [license] = await sql`
          INSERT INTO licenses (application_id, license_key, expires_at)
          VALUES (${application_id}, ${customKey}, ${expires_at || null})
          RETURNING *
        `;
        licenses.push(license);
      }
    } else {
      // Generate random keys
      for (let i = 0; i < count; i++) {
        let key;
        let exists = true;

        // Generate unique key
        while (exists) {
          key = generateRandomKey();
          const [existing] = await sql`
            SELECT id FROM licenses 
            WHERE application_id = ${application_id} AND license_key = ${key}
          `;
          exists = !!existing;
        }

        const [license] = await sql`
          INSERT INTO licenses (application_id, license_key, expires_at)
          VALUES (${application_id}, ${key}, ${expires_at || null})
          RETURNING *
        `;
        licenses.push(license);
      }
    }

    return Response.json({ licenses });
  } catch (error) {
    console.error("Error creating licenses:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

// Get licenses for application
export async function GET(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const url = new URL(request.url);
    const application_id = url.searchParams.get("application_id");

    if (!application_id) {
      return Response.json(
        { error: "Application ID is required" },
        { status: 400 },
      );
    }

    // Verify user owns the application
    const [app] = await sql`
      SELECT id FROM applications 
      WHERE id = ${application_id} AND owner_id = ${session.user.id}
    `;

    if (!app) {
      return Response.json(
        { error: "Application not found or access denied" },
        { status: 404 },
      );
    }

    const licenses = await sql`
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
        au.hwid as used_by_hwid
      FROM licenses l
      LEFT JOIN app_users au ON l.used_by = au.hwid AND l.application_id = au.application_id
      WHERE l.application_id = ${application_id}
      ORDER BY l.created_at DESC
    `;

    return Response.json(licenses);
  } catch (error) {
    console.error("Error fetching licenses:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

// Delete a license key
export async function DELETE(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const url = new URL(request.url);
    const pathParts = url.pathname.split("/");
    const licenseId = pathParts[pathParts.length - 1];

    if (!licenseId) {
      return Response.json(
        { error: "License ID is required" },
        { status: 400 },
      );
    }

    // Verify user owns the application that contains this license
    const [license] = await sql`
      SELECT l.id, l.application_id 
      FROM licenses l
      JOIN applications a ON l.application_id = a.id
      WHERE l.id = ${licenseId} AND a.owner_id = ${session.user.id}
    `;

    if (!license) {
      return Response.json(
        { error: "License not found or access denied" },
        { status: 404 },
      );
    }

    // Delete the license
    await sql`DELETE FROM licenses WHERE id = ${licenseId}`;

    return Response.json({ message: "License deleted successfully" });
  } catch (error) {
    console.error("Error deleting license:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
