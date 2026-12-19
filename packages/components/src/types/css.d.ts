declare module "*.css" {
  import { CSSResult } from "lit";
  const content: CSSResult;
  export default content;
}

declare module "*.css?inline" {
  const content: string;
  export default content;
}
