import sql from "@/app/api/utils/sql";

// User registration with license key (like real KeyAuth)
export async function POST(request) {
  try {
    const body = await request.json();
    const { 
      application_id, 
      username, 
      password, 
      license_key, 
      hwid 
    } = body;

    // Validate required fields
    if (!application_id || !username || !password || !license_key || !hwid) {
      return Response.json({ 
        success: false, 
        error: "Missing required fields: application_id, username, password, license_key, hwid" 
      }, { status: 400 });
    }

    // Check if application exists
    const [application] = await sql`
      SELECT id, name FROM applications WHERE id = ${application_id}
    `;

    if (!application) {
      return Response.json({ 
        success: false, 
        error: "Invalid application ID" 
      }, { status: 400 });
    }

    // Check if license key is valid and not used
    const [license] = await sql`
      SELECT id, expires_at, max_uses, current_uses, is_used 
      FROM licenses 
      WHERE license_key = ${license_key} AND application_id = ${application_id}
    `;

    if (!license) {
      return Response.json({ 
        success: false, 
        error: "Invalid license key" 
      }, { status: 400 });
    }

    // Check if license is expired
    if (license.expires_at && new Date(license.expires_at) < new Date()) {
      return Response.json({ 
        success: false, 
        error: "License key has expired" 
      }, { status: 400 });
    }

    // Check if license has reached max uses
    if (license.current_uses >= license.max_uses) {
      return Response.json({ 
        success: false, 
        error: "License key has reached maximum uses" 
      }, { status: 400 });
    }

    // Check if username already exists for this application
    const [existingUser] = await sql`
      SELECT id FROM app_users 
      WHERE username = ${username} AND application_id = ${application_id}
    `;

    if (existingUser) {
      return Response.json({ 
        success: false, 
        error: "Username already exists" 
      }, { status: 400 });
    }

    // Check if HWID already exists for this application
    const [existingHwid] = await sql`
      SELECT id FROM app_users 
      WHERE hwid = ${hwid} AND application_id = ${application_id}
    `;

    if (existingHwid) {
      return Response.json({ 
        success: false, 
        error: "HWID already registered" 
      }, { status: 400 });
    }

    // Create the user account
    const [newUser] = await sql`
      INSERT INTO app_users (
        application_id, 
        username, 
        hwid, 
        license_id, 
        expires_at, 
        is_active,
        last_login
      ) VALUES (
        ${application_id}, 
        ${username}, 
        ${hwid}, 
        ${license.id}, 
        ${license.expires_at || null}, 
        true,
        NOW()
      ) RETURNING *
    `;

    // Update license usage
    await sql`
      UPDATE licenses 
      SET 
        current_uses = current_uses + 1,
        is_used = true,
        used_at = NOW(),
        used_by = ${hwid}
      WHERE id = ${license.id}
    `;

    // Store password hash (in real KeyAuth, this would be hashed)
    await sql`
      INSERT INTO auth_accounts (
        "userId", 
        type, 
        provider, 
        "providerAccountId", 
        password
      ) VALUES (
        ${newUser.id}, 
        'credentials', 
        'app-auth', 
        ${username}, 
        ${password}
      )
    `;

    return Response.json({ 
      success: true, 
      message: "User registered successfully",
      user: {
        id: newUser.id,
        username: newUser.username,
        expires_at: newUser.expires_at,
        created_at: newUser.created_at
      }
    });

  } catch (error) {
    console.error("Error in user registration:", error);
    return Response.json({ 
      success: false, 
      error: "Internal server error" 
    }, { status: 500 });
  }
}