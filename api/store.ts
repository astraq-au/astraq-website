import { handleStore } from "../server/store.js";

export default {
  fetch(request: Request) {
    return handleStore(request, process.env);
  },
};
