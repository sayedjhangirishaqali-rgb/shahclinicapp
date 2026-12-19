/**
 * Uploads the clinic / store essential images to Cloudinary and prints the
 * resulting public IDs. Run once after adding your Cloudinary credentials to
 * .env.local:
 *
 *   npm run upload:cloudinary
 *
 * Required env vars: CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET
 */
import { v2 as cloudinary } from "cloudinary";

const cloudName = process.env.CLOUDINARY_CLOUD_NAME || process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const apiKey = process.env.CLOUDINARY_API_KEY;
const apiSecret = process.env.CLOUDINARY_API_SECRET;

if (!cloudName || !apiKey || !apiSecret) {
  console.error(
    "Missing Cloudinary credentials. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET to .env.local first."
  );
  process.exit(1);
}

cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret, secure: true });

/** public_id must match `cdnImage(...)` calls in app/components/site.js */
const IMAGES = [
  {
    publicId: "shah-clinic/hero-consultation",
    source: "https://images.unsplash.com/photo-1666214280557-f1b5022eb634?q=80&w=1400&auto=format&fit=crop",
  },
  {
    publicId: "shah-clinic/clinic-doctor",
    source: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?q=80&w=1400&auto=format&fit=crop",
  },
  {
    publicId: "shah-clinic/medical-store",
    source: "https://images.unsplash.com/photo-1471864190281-a93a3070b6de?q=80&w=1400&auto=format&fit=crop",
  },
  {
    publicId: "shah-clinic/about-story",
    source: "https://images.unsplash.com/photo-1584515933487-779824d29309?q=80&w=1400&auto=format&fit=crop",
  },
  {
    publicId: "shah-clinic/contact-medicines",
    source: "https://images.unsplash.com/photo-1607619056574-7b8d3ee536b2?q=80&w=1200&auto=format&fit=crop",
  },
  {
    publicId: "shah-clinic/doctor-rahman-shah",
    source: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?q=80&w=800&auto=format&fit=crop",
  },
  {
    publicId: "shah-clinic/doctor-sara-khan",
    source: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?q=80&w=800&auto=format&fit=crop",
  },
  {
    publicId: "shah-clinic/doctor-imran-sheikh",
    source: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?q=80&w=800&auto=format&fit=crop",
  },
];

const results = [];
for (const img of IMAGES) {
  try {
    const res = await cloudinary.uploader.upload(img.source, {
      public_id: img.publicId,
      overwrite: true,
      resource_type: "image",
    });
    results.push({ publicId: img.publicId, url: res.secure_url });
    console.log(`✓ uploaded ${img.publicId}`);
  } catch (err) {
    console.error(`✗ failed ${img.publicId}: ${err?.message || err}`);
    process.exitCode = 1;
  }
}

console.log("\nCloudinary URLs:");
for (const r of results) console.log(`${r.publicId} -> ${r.url}`);
