// Custom field for Hemobyte. Streamline tails and palette quantisation adapted
// from dithercn flow-field.tsx and shader.tsx (MIT, see /licenses.txt).
precision highp float;
uniform sampler2D u_thresholds;
uniform vec2 u_resolution;
uniform float u_time;

// The disc thickens away from the centre, then curves back at its rim.
float disc(vec2 p, float radius, float a, float tilt) {
    float s = sin(a), c = cos(a);
    vec2 q = mat2(c,-s,s,c) * p / radius;
    q.y /= tilt;
    float r = dot(q,q);
    if (r > 1.0) return -1.0;
    float slope = 5.8 * (r - 0.40) * (1.0 - r) + 4.0 * pow(r, 6.0);
    vec3 n = normalize(vec3(q.x * slope, q.y * slope / tilt, 1.0));
    vec2 lamp = mat2(c,-s,s,c) * vec2(-0.48,0.68);
    float light = dot(n, vec3(lamp,0.56));
    float rim = pow(1.0-n.z, 2.0);
    return 0.17 + 0.68 * max(light,0.0) + 0.20 * rim - 0.26 * exp(-r*10.0);
}

float field(vec2 uv, vec2 res, float t) {
    vec2 p = (uv-0.5) * vec2(res.x/res.y,1.0);
    float x = p.x;
    float y = p.y - 0.20*x - 0.085*sin(5.0*x + t*0.32);
    float lane = y / (1.0 + 0.30*cos(5.5*x - t*0.25)) * 44.0;
    float id = floor(lane + 0.5);
    float seed = fract(sin(id * 17.39) * 147.7);
    float phase = x * 1.7 - t * (0.19 + 0.13*seed) + seed*7.0;
    float tail = smoothstep(0.38,1.0,fract(phase));
    float line = 1.0 - smoothstep(0.04,0.32,abs(lane-id));
    float tone = (0.03 + line * (0.14 + tail*0.56)) * exp(-y*y*10.0);
    for (int i=0; i<12; i++) {
        float k = float(i);
        float u = mod(k*0.73+t*(0.035+0.003*k),2.0)-1.0;
        float v = 0.23*u + 0.26*sin(k*9.3+u*3.3+t*0.24);
        float b = disc(p-vec2(u,v), 0.027+0.036*fract(k*0.42),k+t*0.23,0.52);
        if (b >= 0.0) tone = b*0.77;
    }
    float b = disc(p-vec2(-0.47+0.04*sin(t*0.41),0.18+0.04*cos(t*0.43)),0.15,-0.62+0.2*sin(t*0.5),0.47);
    if (b >= 0.0) tone=b;
    b = disc(p-vec2(0.50,0.29+0.035*sin(t*0.6)),0.22,0.46+0.15*cos(t*0.4),0.42);
    if (b >= 0.0) tone=b;
    b = disc(p-vec2(0.08+0.04*sin(t*0.45),-0.02+0.05*cos(t*0.52)),0.38,0.53+0.18*sin(t*0.41),0.72+0.08*sin(t*0.48));
    if (b >= 0.0) tone=b;
    b = disc(p-vec2(0.56+0.03*cos(t*0.37),-0.24),0.13,-0.87+0.30*sin(t*0.5),0.62);
    if (b >= 0.0) tone=b;
    return tone * smoothstep(0.0,0.15,uv.x) * smoothstep(0.0,0.1,min(uv.y,1.0-uv.y));
}

void main() {
    vec2 cell = floor(gl_FragCoord.xy);
    vec2 uv = (cell + 0.5) / u_resolution;
    float tone = clamp(field(uv, u_resolution, u_time), 0.0, 1.0);
    vec2 at = (mod(cell, 8.0) + 0.5) / 8.0;
    float stored = floor(texture2D(u_thresholds, at).r * 255.0 + 0.5);
    float threshold = (stored + 0.5) / 64.0;
    float scaled = tone * 5.0;
    float index = floor(scaled) + step(threshold, fract(scaled));
    vec3 color = index < 0.5 ? vec3(10,9,9) : index < 1.5 ? vec3(88,5,26) :
        index < 2.5 ? vec3(199,10,45) : index < 3.5 ? vec3(251,42,67) :
        index < 4.5 ? vec3(255,103,97) : vec3(255,203,176);
    gl_FragColor = vec4(color / 255.0, 1.0);
}
