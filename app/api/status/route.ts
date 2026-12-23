import { NextResponse } from "next/server";
import { isCloudinaryConfigured } from "@/lib/cloudinary";
import { isEncryptionConfigured } from "@/lib/encryption";
import { connection } from "next/server";

export async function GET() {
  await connection();
  return NextResponse.json(
    {
      cloudinaryConfigured: isCloudinaryConfigured(),
      encryptionConfigured: isEncryptionConfigured(),
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}
