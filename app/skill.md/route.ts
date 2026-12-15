import { buildDeploySkillMarkdown } from "@/lib/deploy-skill";

export const dynamic = "force-dynamic";

export async function GET() {
  const skill = buildDeploySkillMarkdown();
  return new Response(skill, {
    status: 200,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "no-cache",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
