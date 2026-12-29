// SkSL shaders. All coordinates are device pixels.

/** Northern lights behind the whole page. They drift with time, bend to the pointer and shift with scroll. */
export const AURORA = `
uniform float2 size;
uniform float time;
uniform float scroll;
uniform float2 pointer;
uniform float dark;

float hash(float2 p) {
  p = fract(p * float2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(float2 p) {
  float2 i = floor(p);
  float2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + float2(1, 0)), f.x),
             mix(hash(i + float2(0, 1)), hash(i + float2(1, 1)), f.x), f.y);
}
float curtain(float2 uv, float seed, float base) {
  float sway = noise(float2(uv.x * 1.3 + time * 0.10 + seed, time * 0.07 + seed)) - 0.5;
  sway += 0.35 * (noise(float2(uv.x * 3.4 - time * 0.13, seed * 3.0)) - 0.5);
  float y = uv.y - base - sway * 0.62;
  float rays = 0.45 + 0.55 * noise(float2(uv.x * 11.0 + sway * 7.0, seed + time * 0.25));
  float glow = y < 0.0 ? exp(y * 4.2) : exp(-y * 15.0);
  return glow * rays;
}

half4 main(float2 p) {
  float2 uv = p / size.y;
  float2 m = pointer / size.y;
  float near = exp(-3.5 * distance(uv, m));
  uv.y += near * 0.10;
  float s = scroll * 6.0;

  float3 light = float3(0.0);
  light += float3(0.05, 0.85, 0.52) * curtain(uv, 1.7 + s * 0.3, 0.46 + 0.10 * sin(s));
  light += float3(0.08, 0.62, 0.72) * curtain(uv, 8.3 - s * 0.2, 0.72 + 0.12 * cos(s * 0.8)) * 0.8;
  light += float3(0.52, 0.80, 0.14) * curtain(uv, 15.1 + s * 0.4, 0.98 - 0.10 * sin(s * 0.7)) * 0.42;
  light += float3(0.10, 0.75, 0.50) * near * 0.28;

  float3 night = float3(0.027, 0.039, 0.035) + light * 0.5;
  float3 day = float3(0.969, 0.980, 0.973) - (float3(1.0) - float3(0.45, 0.95, 0.75)) * min(1.0, dot(light, float3(0.55))) * 0.62;
  float3 color = mix(day, night, dark);
  color += (hash(p + fract(time)) - 0.5) / 130.0;
  return half4(half3(color), 1.0);
}`;

/** The portrait inside a drop of liquid glass. blobs[0] is the big drop, the rest carry the icons. */
export const LIQUID = `
uniform shader photo;
uniform float2 anchor;
uniform float zoom;
uniform float time;
uniform float dark;
uniform float3 blobs[7];

half4 main(float2 p) {
  float field = 0.0;
  float2 slope = float2(0.0);
  float main0 = 0.0;
  for (int i = 0; i < 7; i++) {
    float2 d = p - blobs[i].xy;
    float r = blobs[i].z;
    if (i == 0) {
      float a = atan(d.y, d.x);
      r *= 1.0 + 0.030 * sin(a * 3.0 + time * 1.1) + 0.022 * sin(a * 5.0 - time * 1.6);
    }
    float q = max(dot(d, d), 1.0);
    float f = r * r / q;
    field += f;
    slope -= 2.0 * f * d / q;
    if (i == 0) main0 = f;
  }

  // 0 at the rim, 1 in the middle of a drop.
  float depth = 1.0 - 1.0 / sqrt(max(field, 0.0001));
  float edge = clamp((field - 1.0) / max(length(slope), 0.00001) + 0.5, 0.0, 1.0);
  float halo = exp(depth * 7.0) * 0.42 * (1.0 - edge);
  float3 mint = float3(0.204, 0.827, 0.600);
  if (edge <= 0.0) {
    halo *= mix(0.5, 1.0, dark);
    return half4(half3(mint * halo), half(halo));
  }

  float2 inward = slope / max(length(slope), 0.00001);
  float tilt = pow(1.0 - clamp(depth / 0.26, 0.0, 1.0), 1.6);
  float3 n = normalize(float3(-inward * tilt, sqrt(max(0.02, 1.0 - tilt * tilt))));

  // Bend the photo at the rim like thick glass.
  float2 at = p - blobs[0].xy;
  float bend = tilt * blobs[0].z * 0.34;
  float2 look = (at + inward * bend) * zoom + anchor;
  float3 face = float3(photo.eval(look).rgb);

  float swirl = 0.5 + 0.5 * sin(p.x * 0.018 + p.y * 0.024 + time * 1.2 + n.x * 5.0);
  float3 gel = mix(float3(0.012, 0.260, 0.190), float3(0.055, 0.620, 0.440), swirl * 0.7 + 0.3 * tilt);
  float3 color = mix(gel, face, smoothstep(0.55, 0.80, main0 / field));

  // Two lights: one fixed, one circling.
  float3 key = normalize(float3(-0.55, -0.75, 0.65));
  float3 orbit = normalize(float3(cos(time * 0.8), sin(time * 0.8), 0.5));
  float rim = pow(1.0 - n.z, 1.4);
  color += mint * rim * 0.75;
  color += float3(0.36, 0.92, 0.83) * pow(max(dot(n, orbit), 0.0), 9.0) * tilt * 0.8;
  color += float3(1.0) * pow(max(dot(n, key), 0.0), 34.0) * 0.85 * smoothstep(0.02, 0.4, tilt);

  float alpha = edge + halo * (1.0 - edge);
  return half4(half3(clamp(color, 0.0, 1.0) * edge + mint * halo * (1.0 - edge)), half(alpha));
}`;
