import { handlers } from "~/server/auth";
import { gateDemoRouteHandler } from "~/server/demo-routes";

export const GET = gateDemoRouteHandler(handlers.GET);
export const POST = gateDemoRouteHandler(handlers.POST);
