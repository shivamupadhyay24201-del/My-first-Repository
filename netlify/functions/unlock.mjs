
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const galleries = [
  { password: process.env.GALLERY_PASSWORD_1, folder: "gallery1", title: "Gallery 1" },
  { password: process.env.GALLERY_PASSWORD_2, folder: "gallery2", title: "Gallery 2" },
  { password: process.env.GALLERY_PASSWORD_3, folder: "gallery3", title: "Gallery 3" },
  { password: process.env.GALLERY_PASSWORD_4, folder: "gallery4", title: "Gallery 4" },
  { password: process.env.GALLERY_PASSWORD_5, folder: "gallery5", title: "Gallery 5" }
];

export default async (req) => {
  const headers = {
    "Content-Type": "application/json",
    "Cache-Control": "no-store"
  };

  if (req.method !== "POST") {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: "Method not allowed" })
    };
  }

  try {
    const { password } = JSON.parse(req.body || "{}");

    if (typeof password !== "string" || !password) {
      throw new Error("Invalid password");
    }

    const gallery = galleries.find(
      item => item.password && item.password === password
    );

    if (!gallery) {
      throw new Error("Invalid password");
    }

    const { data: files, error } = await supabase.storage
      .from(process.env.SUPABASE_BUCKET)
      .list(gallery.folder);

    if (error) throw error;

    const photos = await Promise.all(
      (files || [])
        .filter(file => file.name && !file.name.startsWith("."))
        .map(async file => {
          const { data, error } = await supabase.storage
            .from(process.env.SUPABASE_BUCKET)
            .createSignedUrl(
              `${gallery.folder}/${file.name}`,
              300
            );

          if (error) throw error;
          return data.signedUrl;
        })
    );

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        success: true,
        gallery: {
          title: gallery.title,
          message: "A special collection of memories ❤️",
          photos
        }
      })
    };
  } catch (error) {
    return {
      statusCode: 401,
      headers,
      body: JSON.stringify({ error: "Incorrect password or gallery unavailable." })
    };
  }
};
