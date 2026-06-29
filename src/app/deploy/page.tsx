import { CareerfolioShell, SparkIcon } from "@/components/careerfolio/Shell";

const deploymentSkillPrompt = `你是一个个人主页部署助手。请帮我把 Careerfolio 生成的个人求职展示页发布成可以发给面试官的公开链接。

当前边界：
- 本提示词只用于部署“生成出来的个人网站”，不是部署 Careerfolio 生成器平台本身
- 生成结果是 LLM 结合模板生成的静态 HTML，大多数情况不需要数据库，也不需要后端服务
- 当前 P0 不直接替用户托管网站，而是提供部署教程和 Deployment Skill Prompt
- 只做部署所需的最小调整，不要重构页面，不要改变视觉设计

工作原则：
1. 先查看文件，再选择部署方式，不要直接猜
2. 每一步都告诉我“应该打开哪个页面、点击哪个入口、看到什么算成功”
3. 如果我卡住了，先让我提供当前页面截图或错误信息
4. 不要把这个任务当成部署 Careerfolio 平台源码

部署前查看步骤：
1. 导出的 HTML 文件是否命名为 index.html
2. 如果只有单个 HTML 文件，是否需要把文件名改成 index.html
3. HTML 里引用的图片、CSS、JS 是否都在导出包里
4. 是否有 assets、images 或其他资源文件夹需要一起上传
5. 用户是否已有 GitHub 账号、Vercel 账号或自定义域名

GitHub Pages：
查看步骤：
1. 查看发布文件夹根目录是否有 index.html
2. 查看是否有 .nojekyll；没有就创建
3. 查看 GitHub 仓库是否 Public
4. 查看 Settings -> Pages 是否选择 Deploy from a branch
操作步骤：
1. 创建 GitHub 仓库
2. 上传 index.html 和所有静态资源到仓库根目录
3. 进入 Settings -> Pages，Branch 选择 main，目录选择 /root
4. 保存并等待发布完成
排查步骤：
1. 404 先查 index.html 是否在根目录
2. 样式或图片丢失先查资源路径和 .nojekyll
3. 链接打不开时提醒用户换网络或准备备用链接

Vercel 免费链接：
查看步骤：
1. 查看导出物是单个 index.html、完整文件夹还是 zip
2. 查看图片资源是否和 HTML 一起存在
3. 查看用户是否要最快拿到链接
操作步骤：
1. 打开 Vercel Drop
2. 上传 index.html、完整文件夹或 zip
3. 填项目名并点击 Deploy
4. 复制 xxx.vercel.app 链接并测试
排查步骤：
1. 页面空白先检查是否只上传了 HTML 而漏掉图片或资源文件夹
2. 链接打不开时提醒用户测试网络环境

Vercel + 自定义域名：
- 先确认已有 xxx.vercel.app 链接
查看步骤：
1. 查看 Vercel 项目是否已经能通过 vercel.app 正常访问
2. 查看用户是否已购买域名
3. 查看要绑定的是根域名 yourname.com 还是 www 子域名 www.yourname.com
操作步骤：
1. 进入 Vercel 项目 Settings -> Domains
2. 点击 Add Domain，输入域名
3. 按 Vercel 页面提示去域名服务商后台配置 DNS 或 Nameserver
4. 等待验证成功并测试真实域名
排查步骤：
1. 不要写死 DNS 记录，以 Vercel 页面提示为准
2. 验证失败时检查 DNS 记录是否填错或冲突
3. 不确定时先让我提供 Vercel 和域名服务商页面截图`;

type TutorialStep = {
  title: string;
  intro?: string;
  bullets?: readonly string[];
  code?: string;
  result?: string;
};

const tutorials = [
  {
    id: "github-pages",
    title: "GitHub Pages 部署静态 HTML",
    intro: "适合导出的 HTML 静态网页包。免费、稳定，适合个人主页、作品集和技术岗展示。",
    meta: ["免费", "适合静态 HTML", "需要 GitHub 账号"],
    steps: [
      {
        title: "1. 先确认你手里的文件类型",
        intro:
          "这里说的是 Careerfolio 生成出来的个人主页，不是 Careerfolio 这个生成器平台的源码。使用者拿到的应该是静态 HTML。",
        bullets: [
          "如果导出的是单个 HTML 文件，请确认文件名是 index.html。",
          "如果导出的是压缩包，解压后根目录应该能看到 index.html。",
          "如果页面带图片，导出包里还应该包含图片文件或 assets 文件夹。",
          "使用者不需要安装 Node.js，不需要运行 npm install，也不需要理解 React 或 Next.js。",
        ],
        result: "最终要上传到 GitHub Pages 的目录里，必须直接包含 index.html。",
      },
      {
        title: "2. 整理发布文件夹",
        intro: "建议新建一个干净文件夹，只放要发布的个人主页文件，避免把无关文件上传到 GitHub。",
        bullets: [
          "把 index.html 放在文件夹根目录。",
          "如果有图片、CSS 或 JS 文件，把它们按导出时的相对路径一起放进去。",
          "不要只上传 index.html 而漏掉图片文件，否则页面可能能打开但图片丢失。",
          "如果 Careerfolio 导出的是 zip，优先直接使用解压后的完整内容。",
        ],
        result: "这个文件夹就是你的发布包。它不是 React 项目，也不是 Careerfolio 平台源码。",
      },
      {
        title: "3. 创建 GitHub 仓库",
        bullets: [
          "登录 GitHub。",
          "点击 New repository，新建一个 Public 公开仓库。",
          "如果你想要 https://你的用户名.github.io 这种主页链接，仓库名必须写成 你的用户名.github.io。",
          "如果仓库名不是 用户名.github.io，最终链接通常会带项目名，例如 https://用户名.github.io/仓库名/。",
          "仓库初始化时可以不勾选 README，避免小白上传时分不清文件位置。",
        ],
      },
      {
        title: "4. 上传网站文件",
        bullets: [
          "进入新仓库页面，点击 Add file -> Upload files。",
          "把发布文件夹里的所有内容拖进去。注意是文件夹里的内容，不是把整个文件夹作为一层上传。",
          "确认仓库根目录能直接看到 index.html。",
          "如果有 assets 或 images 文件夹，也要一起上传。",
          "点击 Commit changes 保存上传。",
        ],
        result: "上传后，仓库首页应该能看到 index.html 和 assets / 图片等资源文件。",
      },
      {
        title: "5. 添加 .nojekyll 文件",
        intro: "这一步很重要，尤其是文件里有 _next、_assets 这类以下划线开头的目录时。",
        bullets: [
          "在 GitHub 仓库页面点击 Add file -> Create new file。",
          "文件名填写 .nojekyll，注意前面有一个点，且全部小写。",
          "文件内容留空即可。",
          "点击 Commit changes。",
        ],
        result: ".nojekyll 会告诉 GitHub Pages 不要用 Jekyll 处理你的静态资源目录。",
      },
      {
        title: "6. 开启 GitHub Pages",
        bullets: [
          "进入仓库 Settings。",
          "在左侧找到 Pages。",
          "在 Build and deployment 下，Source 选择 Deploy from a branch。",
          "Branch 选择 main，目录选择 /root，然后点击 Save。",
          "等待 1 到 3 分钟，刷新 Pages 页面查看发布状态。",
        ],
      },
      {
        title: "7. 访问并排查",
        bullets: [
          "用户名仓库访问 https://你的用户名.github.io。",
          "普通仓库访问 https://你的用户名.github.io/仓库名/。",
          "如果 404，先检查仓库是否 Public、Pages 是否保存成功、index.html 是否在根目录。",
          "如果样式或图片丢失，优先检查资源路径和 .nojekyll 文件。",
        ],
      },
    ],
    warning:
      "GitHub Pages 对小白稍微不友好，用户名仓库规则也容易写错；另外在部分网络环境下可能需要 VPN 或备用访问方式。",
  },
  {
    id: "vercel-free",
    title: "Vercel 免费域名部署",
    intro: "适合 Careerfolio 生成出来的静态 HTML。部署后获得 xxx.vercel.app 链接。",
    meta: ["最快出链接", "支持拖拽上传", "不需要写代码"],
    steps: [
      {
        title: "1. 准备 HTML 发布包",
        bullets: [
          "从 Careerfolio 下载生成结果。",
          "如果是单个 HTML 文件，请把文件名改成 index.html。",
          "如果是 zip，先确认里面有 index.html 和相关图片资源。",
          "使用者不需要准备 React / Next.js / Vite 项目。",
        ],
      },
      {
        title: "2. 用 Vercel Drop 上传",
        bullets: [
          "打开 Vercel Drop。",
          "把 index.html、完整文件夹或 zip 拖到页面里。",
          "填写项目名，点击 Deploy。",
          "等待部署完成，复制 xxx.vercel.app 链接。",
        ],
        result: "这种方式不需要 GitHub、命令行或本地配置，最适合小白快速拿到链接。",
      },
      {
        title: "3. 也可以用 GitHub 导入静态仓库",
        intro: "如果用户已经按方案一把 HTML 文件放进了 GitHub 仓库，也可以让 Vercel 导入这个仓库。",
        bullets: [
          "登录 Vercel。",
          "点击 Add New Project。",
          "选择 Import Git Repository。",
          "选择那个只包含 index.html 和静态资源的仓库。",
          "如果 Vercel 没有识别框架，就让它按静态文件发布。",
        ],
      },
      {
        title: "4. 部署完成后检查",
        bullets: [
          "打开 Vercel 给出的 xxx.vercel.app 链接。",
          "检查首页是否能打开。",
          "检查图片、样式、按钮和跳转是否正常。",
          "用手机和电脑都打开一次。",
          "如果要发给国内招聘方，最好在不稳定网络下也测试一次。",
        ],
      },
      {
        title: "5. 后续更新网站",
        bullets: [
          "Vercel Drop：重新上传新 zip 或新文件夹。",
          "GitHub Import：替换 GitHub 仓库里的 index.html 和资源文件，Vercel 会自动重新部署。",
          "如果只是改文字，优先回到 Careerfolio 重新生成并导出，避免手改出错。",
        ],
      },
    ],
    warning:
      "vercel.app 免费链接可能在部分网络环境下打不开或较慢。如果链接要放进简历、BOSS 或邮件，建议准备 GitHub Pages 或自定义域名备用。",
  },
  {
    id: "custom-domain",
    title: "Vercel + 自定义域名",
    intro: "适合希望建立正式个人品牌的用户。先完成 Vercel 部署，再购买并绑定真实域名。",
    meta: ["更正式", "需要购买域名", "按 Vercel 提示配置 DNS"],
    steps: [
      {
        title: "1. 先完成 Vercel 免费部署",
        bullets: [
          "先完成方案二，确保网站已经有 xxx.vercel.app 链接。",
          "先打开这个链接，确认网站内容、样式和图片都正常。",
          "不要一边排查 HTML 资源问题一边绑定域名，否则很难判断问题来源。",
        ],
      },
      {
        title: "2. 购买一个域名",
        bullets: [
          "可以通过腾讯云、阿里云、Namecheap、Cloudflare 等服务商购买。",
          "求职主页建议选择容易读、容易拼写、和你名字相关的域名。",
          "常见形态：yourname.com 是根域名，www.yourname.com 是 www 子域名。",
          "国内平台购买域名时，后续如果要接入国内服务器可能涉及备案；只绑定到 Vercel 通常按服务商和访问地区规则处理。",
        ],
      },
      {
        title: "3. 在 Vercel 添加域名",
        bullets: [
          "打开 Vercel 项目。",
          "进入 Settings -> Domains。",
          "点击 Add Domain。",
          "输入你的域名，例如 yourname.com。",
          "如果需要，也可以继续添加 www.yourname.com。",
        ],
      },
      {
        title: "4. 按 Vercel 页面提示配置 DNS",
        bullets: [
          "回到域名服务商后台，找到 DNS 解析或域名解析页面。",
          "根据 Vercel 的提示添加 A 记录、CNAME 记录，或切换 Nameserver。",
          "不要照抄旧教程里的固定记录值，因为根域名、www 子域名、Nameserver 方案可能不同。",
          "不要随意删除邮箱、企业微信、其他网站正在使用的 DNS 记录。",
        ],
      },
      {
        title: "5. 等待验证成功",
        bullets: [
          "DNS 生效可能需要几分钟到数小时。",
          "回到 Vercel Domains 页面查看域名状态。",
          "看到 Valid 或正常状态后，用真实域名打开网站。",
          "同时测试 yourname.com 和 www.yourname.com 是否都能访问。",
        ],
      },
      {
        title: "6. 常见问题排查",
        bullets: [
          "如果一直验证失败，检查 DNS 记录是否填错、是否存在冲突记录。",
          "如果根域名能打开但 www 不能打开，检查 www 子域名是否也添加到了 Vercel。",
          "如果浏览器提示证书问题，等待 Vercel 自动签发 HTTPS 证书。",
          "如果不确定服务商后台怎么填，先截图给 AI Agent 或懂技术的人看，不要乱删记录。",
        ],
      },
    ],
    warning:
      "不要提前写死 A 记录或 CNAME 值。根域名、www 子域名、是否使用 Vercel Nameserver 的提示可能不同，以 Vercel 页面提示为准。",
  },
] as const;

const deployOptions = [
  {
    id: "github-pages",
    eyebrow: "方案一",
    title: "GitHub Pages 部署",
    feature: "免费发布，与 GitHub 账号绑定。",
    caveat: "GitHub Pages 链接在部分网络环境下可能较慢或打不开，发给国内招聘方前建议先测试。",
    cta: "查看 GitHub Pages 教程",
  },
  {
    id: "vercel-free",
    eyebrow: "方案二",
    title: "Vercel 链接部署",
    feature: "免费发布，方便快速部署。",
    caveat: "vercel.app 在部分网络环境下也可能访问不稳定，重要场景建议准备备用链接。",
    cta: "查看 Vercel 免费教程",
  },
  {
    id: "custom-domain",
    eyebrow: "方案三",
    title: "Vercel + 真实域名部署",
    feature: "方便快速部署，并且链接稳定。",
    caveat: "需要先购买域名，可通过腾讯云、阿里云、Namecheap、Cloudflare 等服务商完成；DNS 记录以 Vercel 页面提示为准。",
    cta: "查看域名绑定教程",
  },
] as const;

export default function DeployPage() {
  return (
    <CareerfolioShell active="deploy">
      <section className="cf-main cf-deploy-page">
        <div className="cf-page-head cf-deploy-head">
          <div>
            <p className="cf-eyebrow">Deploy</p>
            <h1 className="cf-title">发布你的个人主页</h1>
            <p className="cf-lead">
              这里教的是部署 Careerfolio 生成出来的个人主页 HTML，不是部署 Careerfolio 这个生成器平台本身。
              生成结果大多数情况下不需要数据库，也不需要后端服务。
            </p>
          </div>
          <div className="cf-deploy-boundary">
            <strong>先分清两件事</strong>
            <span>
              生成器平台是 Next.js；使用者导出的作品是静态 HTML。本页只服务于后者的发布教程和部署助手。
            </span>
          </div>
        </div>

        <section className="cf-deploy-cards" aria-label="部署方式">
          {deployOptions.map((option) => (
            <a className="cf-deploy-card" href={`#${option.id}`} key={option.id}>
              <span className="cf-deploy-card-eyebrow">{option.eyebrow}</span>
              <h2>{option.title}</h2>
              <div className="cf-deploy-card-section">
                <span>部署方式</span>
                <strong>{option.title}</strong>
              </div>
              <div className="cf-deploy-card-section">
                <span>特点</span>
                <p>{option.feature}</p>
              </div>
              <p className="cf-deploy-risk">
                <strong>缺点 / 提示：</strong>
                {option.caveat}
              </p>
              <span className="cf-deploy-card-link">{option.cta}</span>
            </a>
          ))}
        </section>

        <section className="cf-deploy-skill">
          <div className="cf-deploy-skill-copy">
            <p className="cf-eyebrow">Deployment Skill</p>
            <h2>复制给 AI Agent 的部署助手</h2>
            <p>
              这个提示词可以交给 Codex、Cursor 或 Claude Code，让它围绕导出的 HTML 文件完成发布，不处理平台源码部署。
            </p>
            <div className="cf-deploy-actions">
              <a className="cf-primary-action compact" download href="/deployment-skill-prompt.md">
                下载 Skill Prompt
              </a>
              <a className="cf-secondary-action" href="#skill-preview">
                预览提示词
              </a>
            </div>
          </div>
          <pre className="cf-deploy-prompt" id="skill-preview">
            <code>{deploymentSkillPrompt}</code>
          </pre>
        </section>

        <section className="cf-deploy-detail-list" aria-label="部署教程详情">
          {tutorials.map((tutorial) => (
            <DeployDetail key={tutorial.id} {...tutorial} />
          ))}
        </section>
      </section>
    </CareerfolioShell>
  );
}

function DeployDetail({
  id,
  intro,
  meta,
  steps,
  title,
  warning,
}: {
  id: string;
  intro: string;
  meta: readonly string[];
  steps: readonly TutorialStep[];
  title: string;
  warning: string;
}) {
  return (
    <article className="cf-deploy-detail" id={id}>
      <header className="cf-deploy-detail-head">
        <SparkIcon className="cf-title-spark" />
        <h2>{title}</h2>
        <p>{intro}</p>
        <div className="cf-deploy-meta">
          {meta.map((item) => (
            <span key={item}>{item}</span>
          ))}
        </div>
      </header>
      <div className="cf-deploy-step-stack">
        {steps.map((step) => (
          <section className="cf-deploy-step" key={step.title}>
            <h3>{step.title}</h3>
            {step.intro ? <p>{step.intro}</p> : null}
            {step.bullets ? (
              <ul>
                {step.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            ) : null}
            {step.code ? (
              <pre className="cf-deploy-code">
                <code>{step.code}</code>
              </pre>
            ) : null}
            {step.result ? <p className="cf-deploy-result">{step.result}</p> : null}
          </section>
        ))}
      </div>
      <p className="cf-deploy-warning">{warning}</p>
    </article>
  );
}
