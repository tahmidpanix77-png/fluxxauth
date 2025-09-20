import sql from "@/app/api/utils/sql";

// Public API for license validation and user authentication
export async function POST(request) {
  try {
    const body = await request.json();
    const { 
      api_key, 
      license_key, 
      hwid, 
      username,
      action = 'validate' // 'validate', 'activate'
    } = body;

    if (!api_key || !license_key || !hwid) {
      return Response.json({ 
        success: false,
        error: "API key, license key, and HWID are required" 
      }, { status: 400 });
    }

    // Get application by API key
    const [app] = await sql`
      SELECT id, name FROM applications 
      WHERE api_key = ${api_key}
    `;

    if (!app) {
      return Response.json({ 
        success: false,
        error: "Invalid API key" 
      }, { status: 401 });
    }

    // Get license
    const [license] = await sql`
      SELECT * FROM licenses 
      WHERE application_id = ${app.id} AND license_key = ${license_key}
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
        error: "License has expired" 
      }, { status: 400 });
    }

    // Check if license has reached max uses
    if (license.current_uses >= license.max_uses) {
      return Response.json({ 
        success: false,
        error: "License has reached maximum uses" 
      }, { status: 400 });
    }

    // Check for existing user with this HWID
    const [existingUser] = await sql`
      SELECT * FROM app_users 
      WHERE application_id = ${app.id} AND hwid = ${hwid}
    `;

    if (action === 'activate') {
      if (existingUser) {
        // User already exists, just validate
        if (!existingUser.is_active) {
          return Response.json({ 
            success: false,
            error: "User account is disabled" 
          }, { status: 400 });
        }

        if (existingUser.expires_at && new Date(existingUser.expires_at) < new Date()) {
          return Response.json({ 
            success: false,
            error: "User account has expired" 
          }, { status: 400 });
        }

        // Update last login
        await sql`
          UPDATE app_users 
          SET last_login = CURRENT_TIMESTAMP, ip_address = ${request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || '127.0.0.1'}
          WHERE id = ${existingUser.id}
        `;

        return Response.json({ 
          success: true,
          message: "User validated successfully",
          user: {
            username: existingUser.username,
            hwid: existingUser.hwid,
            created_at: existingUser.created_at,
            expires_at: existingUser.expires_at,
            last_login: new Date().toISOString()
          }
        });
      } else {
        // Create new user
        const [newUser] = await sql`
          INSERT INTO app_users (
            application_id, 
            username, 
            hwid, 
            license_id,
            expires_at,
            ip_address
          )
          VALUES (
            ${app.id}, 
            ${username || null}, 
            ${hwid}, 
            ${license.id},
            ${license.expires_at || null},
            ${request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || '127.0.0.1'}
          )
          RETURNING *
        `;

        // Mark license as used and increment usage
        await sql`
          UPDATE licenses 
          SET 
            is_used = true, 
            used_at = CURRENT_TIMESTAMP,
            used_by = ${hwid},
            current_uses = current_uses + 1
          WHERE id = ${license.id}
        `;

        return Response.json({ 
          success: true,
          message: "User activated successfully",
          user: {
            username: newUser.username,
            hwid: newUser.hwid,
            created_at: newUser.created_at,
            expires_at: newUser.expires_at,
            last_login: newUser.created_at
          }
        });
      }
    } else {
      // Just validate existing user
      if (!existingUser) {
        return Response.json({ 
          success: false,
          error: "User not found. Please activate first." 
        }, { status: 404 });
      }

      if (!existingUser.is_active) {
        return Response.json({ 
          success: false,
          error: "User account is disabled" 
        }, { status: 400 });
      }

      if (existingUser.expires_at && new Date(existingUser.expires_at) < new Date()) {
        return Response.json({ 
          success: false,
          error: "User account has expired" 
        }, { status: 400 });
      }

      // Update last login
      await sql`
        UPDATE app_users 
        SET last_login = CURRENT_TIMESTAMP, ip_address = ${request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || '127.0.0.1'}
        WHERE id = ${existingUser.id}
      `;

      return Response.json({ 
        success: true,
        message: "User validated successfully",
        user: {
          username: existingUser.username,
          hwid: existingUser.hwid,
          created_at: existingUser.created_at,
          expires_at: existingUser.expires_at,
          last_login: new Date().toISOString()
        }
      });
    }

    // Log API usage
    await sql`
      INSERT INTO api_logs (
        application_id, 
        endpoint, 
        method, 
        status_code,
        ip_address,
        user_agent
      ) VALUES (
        ${app.id}, 
        '/auth-api/validate', 
        'POST',
        200,
        ${request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || '127.0.0.1'},
        ${request.headers.get('user-agent') || ''}
      )
    `;

  } catch (error) {
    console.error("Error in auth API:", error);
    return Response.json({ 
      success: false,
      error: "Internal server error" 
    }, { status: 500 });
  }
}