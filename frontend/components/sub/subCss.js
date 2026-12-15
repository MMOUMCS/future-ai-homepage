// 서브 화면 스타일. 섀도 DOM 안의 <style> 로 넣기 위해 문자열로 불러온다 (next.config.mjs 의 *.shadow.css 규칙).
// 원본처럼 파일 번호 순서대로 이어 붙인다.
import base from "@/styles/sub/01-base.shadow.css";
import header from "@/styles/sub/02-header.shadow.css";
import hero from "@/styles/sub/03-hero.shadow.css";
import blocks from "@/styles/sub/04-blocks.shadow.css";
import steps from "@/styles/sub/05-steps.shadow.css";
import architecture from "@/styles/sub/06-architecture.shadow.css";
import relay from "@/styles/sub/07-relay.shadow.css";
import product from "@/styles/sub/08-product.shadow.css";
import cases from "@/styles/sub/09-cases.shadow.css";
import notice from "@/styles/sub/10-notice.shadow.css";
import footer from "@/styles/sub/11-footer.shadow.css";
import responsive from "@/styles/sub/12-responsive.shadow.css";
import clients from "@/styles/sub/13-clients.shadow.css";
import pageHero from "@/styles/sub/14-page-hero.shadow.css";
import colorIcons from "@/styles/sub/16-color-icons.shadow.css";
import pageHeroLight from "@/styles/sub/17-hero.shadow.css";
import business from "@/styles/sub/18-business.shadow.css";
import businessScenes from "@/styles/sub/19-business-scenes.shadow.css";
import solution from "@/styles/sub/20-solution.shadow.css";
import caseList from "@/styles/sub/21-case.shadow.css";
import { BASE_PATH } from "@/lib/demo";

const SUB_CSS = [
  base,
  header,
  hero,
  blocks,
  steps,
  architecture,
  relay,
  product,
  cases,
  notice,
  footer,
  responsive,
  clients,
  pageHero,
  colorIcons,
  pageHeroLight,
  business,
  businessScenes,
  solution,
  caseList,
].join("\n");

// 하위 경로 배포(디자인 데모)에서는 그림 주소 앞에 그 경로를 붙인다
export default BASE_PATH ? SUB_CSS.replaceAll('url("/assets/', `url("${BASE_PATH}/assets/`) : SUB_CSS;
