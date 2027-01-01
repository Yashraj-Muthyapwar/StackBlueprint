import { drawTexture } from "./kit";

type Line = readonly [text: string, wrong?: boolean];
export type FileSheet = { name: string; color: string; lines: Line[] };

/** The raw sales files of level 1. The machine there cleans exactly these mistakes. */
export const RAW_FILES: FileSheet[] = [
  {
    name: "JSON",
    color: "#e4502a",
    lines: [['{"id": 101,'], [' "amt": 1200}'], ['{"id": 104,'], [' "amt": null}', true]],
  },
  {
    name: "CSV",
    color: "#0f8f7a",
    lines: [["id,item,amt"], ["102,Phone,800"], ["102,Phone,800", true]],
  },
  {
    name: "PARQUET",
    color: "#2f6fd0",
    lines: [["id    103"], ["item  Tablet"], ["amt   400"]],
  },
];

/** One file as a sheet of paper. Large type, so it can be read from the machine in view. */
export const drawFile = ({ name, color, lines }: FileSheet) =>
  drawTexture(512, 640, (ctx, w, h) => {
    const fold = 104;
    const edge = 14;
    const sheet = () => {
      ctx.beginPath();
      ctx.moveTo(edge + 26, edge);
      ctx.lineTo(w - fold, edge);
      ctx.lineTo(w - edge, fold);
      ctx.lineTo(w - edge, h - edge - 26);
      ctx.quadraticCurveTo(w - edge, h - edge, w - edge - 26, h - edge);
      ctx.lineTo(edge + 26, h - edge);
      ctx.quadraticCurveTo(edge, h - edge, edge, h - edge - 26);
      ctx.lineTo(edge, edge + 26);
      ctx.quadraticCurveTo(edge, edge, edge + 26, edge);
      ctx.closePath();
    };
    sheet();
    ctx.fillStyle = "#fffaf2";
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = color;
    ctx.fillRect(0, h - 196, w, 196);
    ctx.restore();
    ctx.fillStyle = "#e3d3bf";
    ctx.beginPath();
    ctx.moveTo(w - fold, edge);
    ctx.lineTo(w - fold, fold);
    ctx.lineTo(w - edge, fold);
    ctx.fill();
    sheet();
    ctx.lineWidth = 12;
    ctx.strokeStyle = color;
    ctx.stroke();
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.font = `800 ${name.length > 5 ? 98 : 136}px "Inter Variable", system-ui, sans-serif`;
    ctx.fillText(name, w / 2, h - (name.length > 5 ? 70 : 58));
    ctx.textAlign = "left";
    ctx.font = '700 46px "JetBrains Mono Variable", ui-monospace, monospace';
    const step = lines.length > 3 ? 66 : 92;
    lines.forEach(([text, wrong], i) => {
      const y = (lines.length > 3 ? 98 : 150) + i * step;
      if (wrong) {
        ctx.fillStyle = "#ffd5cb";
        ctx.beginPath();
        ctx.roundRect(34, y - 46, w - 68, 62, 10);
        ctx.fill();
      }
      ctx.fillStyle = wrong ? "#c22a10" : "#3b2c24";
      ctx.fillText(text, 48, y);
    });
  });
