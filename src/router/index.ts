import { createRouter, createWebHistory } from "vue-router";
import CustomersView from "../views/CustomersView.vue";

const routes = [
  {
    path: "/customers",
    name: "customers",
    component: CustomersView,
  },
];

export const router = createRouter({
  history: createWebHistory(),
  routes,
});
