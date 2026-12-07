// The ASCII glyph atlas for the particle field: real glyphs rasterised into one
// strip so the shader samples characters instead of faking them with geometry.
// Same approach as MegD1/Ice-works-showcase (MIT).
export const ASCII_GLYPHS = ".:+x*#@";

export function createAsciiTexture(gl) {
    const cell = 128;
    const canvas = document.createElement("canvas");
    canvas.width = cell * ASCII_GLYPHS.length;
    canvas.height = cell;

    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#ffffff";
    ctx.font =
        "700 84px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let i = 0; i < ASCII_GLYPHS.length; i++) {
        ctx.fillText(ASCII_GLYPHS[i], i * cell + cell * 0.5, cell * 0.51);
    }

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return tex;
}
