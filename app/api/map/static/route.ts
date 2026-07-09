import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const keys = [process.env.AMAP_WEB_KEY, process.env.NEXT_PUBLIC_AMAP_JS_KEY].filter((key): key is string => Boolean(key));
  const { searchParams } = new URL(request.url);
  const points = searchParams.get("points")?.split(";").filter(Boolean) ?? [];

  if (keys.length === 0 || points.length === 0) {
    return new NextResponse("Missing map configuration", { status: 400 });
  }

  const center = points[0];
  const markers = points.map((point, index) => `mid,0x7f9f90,${index + 1}:${point}`).join("|");
  const paths = points.length > 1 ? `5,0x7f9f90,1,,:${points.join(";")}` : undefined;
  for (const key of keys) {
    const url = new URL("https://restapi.amap.com/v3/staticmap");
    url.searchParams.set("key", key);
    url.searchParams.set("location", center);
    url.searchParams.set("zoom", "12");
    url.searchParams.set("size", "1024*640");
    url.searchParams.set("scale", "2");
    url.searchParams.set("markers", markers);
    if (paths) {
      url.searchParams.set("paths", paths);
    }

    const response = await fetch(url);
    const contentType = response.headers.get("content-type") ?? "";
    if (response.ok && contentType.startsWith("image/")) {
      return new NextResponse(await response.arrayBuffer(), {
        headers: {
          "Content-Type": contentType,
          "Cache-Control": "public, max-age=600"
        }
      });
    }
  }

  return new NextResponse("Amap static map failed", { status: 502 });
}
