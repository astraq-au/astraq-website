import { handleSupplier } from "../server/supplier.js";

export default {
  fetch(request: Request) {
    return handleSupplier(request, process.env);
  },
};
