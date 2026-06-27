import { sampleResumeData } from "@/data/sampleResumeData";
import { GrowthStoryTemplate } from "@/templates/growth-story/Template";
import { growthStoryMeta } from "@/templates/growth-story/meta";

export default function Home() {
  return (
    <>
      <div className="border-b border-slate-200 bg-white px-6 py-3 text-sm text-slate-700">
        当前预览：{growthStoryMeta.name} / {growthStoryMeta.description}
      </div>
      <GrowthStoryTemplate data={sampleResumeData} />
    </>
  );
}
