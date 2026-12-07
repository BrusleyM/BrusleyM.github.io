import { site } from "./site.ts";

const analyticsScript = "https://gc.zgo.at";
const analyticsEndpoint = "https://brusleym.goatcounter.com";
const formEndpoints = site.formEndpoint ? [new URL(site.formEndpoint).origin] : [];

export const externalSources = {
  script: [analyticsScript],
  connect: [analyticsEndpoint, ...formEndpoints],
  image: [analyticsEndpoint],
};
