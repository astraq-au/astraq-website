import { handleAlliance } from "../server/alliance.js";

export default {
  fetch(request: Request) {
    return handleAlliance(request, process.env);
  },
};
