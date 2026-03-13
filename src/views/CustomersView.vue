<script setup lang="ts">
import { ref, onMounted, watch } from "vue";
import { Modal } from "bootstrap";
import {
  getCustomers,
  createCustomer,
  updateCustomer,
  deleteCustomer,
} from "../services/customerService";
import type { Customer } from "../types/Customer";

/* =========================
   STATE
========================= */
const customers = ref<Customer[]>([]);
const total = ref(0);
const page = ref(1);
const nameFilter = ref("");

const form = ref<Partial<Customer>>({
  name: "",
  cuit: "",
  address: "",
  phone: "",
});

const errors = ref<Record<string, string[]>>({});
const editingId = ref<number | null>(null);

let modal: Modal;
let debounceTimer: number;

/* =========================
   LOAD
========================= */
async function loadCustomers() {
  const res = await getCustomers(page.value, nameFilter.value);
  customers.value = res.items;
  total.value = res.total;
}

/* =========================
   VALIDATION (CLIENT)
========================= */
function validateForm(): boolean {
  errors.value = {};

  if (!form.value.name || form.value.name.length < 3) {
    errors.value.name = ["El nombre debe tener al menos 3 caracteres"];
  }

  if (!form.value.cuit) {
    errors.value.cuit = ["El CUIT es obligatorio"];
  }

  return Object.keys(errors.value).length === 0;
}

/* =========================
   SAVE
========================= */
async function saveCustomer() {
  if (!validateForm()) return;

  try {
    if (editingId.value) {
      await updateCustomer(editingId.value, form.value);
    } else {
      await createCustomer(form.value);
    }

    closeModal();
    loadCustomers();
  } catch (e: any) {
    // API Platform validation errors
    if (e.response?.data?.violations) {
      e.response.data.violations.forEach((v: any) => {
        errors.value[v.propertyPath] = [v.message];
      });
    }
  }
}

/* =========================
   DELETE
========================= */
async function removeCustomer(id: number) {
  if (confirm("¿Eliminar cliente?")) {
    await deleteCustomer(id);
    loadCustomers();
  }
}

/* =========================
   MODAL
========================= */
function openModal(customer?: Customer) {
  resetForm();

  if (customer) {
    editingId.value = customer.id;
    form.value = { ...customer };
  }

  modal.show();
}

function closeModal() {
  modal.hide();
}

function resetForm() {
  editingId.value = null;
  form.value = {
    name: "",
    cuit: "",
    address: "",
    phone: "",
  };
  errors.value = {};
}

/* =========================
   DEBOUNCED SEARCH
========================= */
watch(nameFilter, () => {
  clearTimeout(debounceTimer);
  debounceTimer = window.setTimeout(() => {
    page.value = 1;
    loadCustomers();
  }, 400);
});

/* =========================
   INIT
========================= */
onMounted(() => {
  modal = new Modal(document.getElementById("customerModal")!);
  loadCustomers();
});
</script>

<template>
  <div class="container mt-4">
    <div class="d-flex justify-content-between mb-3">
      <h3>Customers</h3>
      <button class="btn btn-primary" @click="openModal()">➕ Nuevo</button>
    </div>

    <!-- Search -->
    <input
      v-model="nameFilter"
      class="form-control mb-3"
      placeholder="Buscar por nombre..."
    />

    <!-- Table -->
    <table class="table table-bordered">
      <thead>
        <tr>
          <th>ID</th>
          <th>Name</th>
          <th>CUIT</th>
          <th>Address</th>
          <th>Phone</th>
          <th width="140">Acciones</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="c in customers" :key="c.id">
          <td>{{ c.id }}</td>
          <td>{{ c.name }}</td>
          <td>{{ c.cuit }}</td>
          <td>{{ c.address }}</td>
          <td>{{ c.phone }}</td>
          <td>
            <button class="btn btn-sm btn-warning me-2" @click="openModal(c)">
              ✏️
            </button>
            <button class="btn btn-sm btn-danger" @click="removeCustomer(c.id)">
              ❌
            </button>
          </td>
        </tr>
      </tbody>
    </table>

    <!-- Pagination -->
    <div class="mt-3">
      <button
        class="btn btn-outline-primary me-2"
        :disabled="page === 1"
        @click="page--; loadCustomers()"
      >
        ◀
      </button>
      <button
        class="btn btn-outline-primary"
        :disabled="customers.length === 0"
        @click="page++; loadCustomers()"
      >
        ▶
      </button>
    </div>
  </div>

  <!-- MODAL -->
  <div class="modal fade" id="customerModal" tabindex="-1">
    <div class="modal-dialog">
      <div class="modal-content">

        <div class="modal-header">
          <h5 class="modal-title">
            {{ editingId ? "Editar cliente" : "Nuevo cliente" }}
          </h5>
          <button class="btn-close" @click="closeModal"></button>
        </div>

        <div class="modal-body">
          <input v-model="form.name" class="form-control mb-1" placeholder="Name" />
          <small class="text-danger" v-if="errors.name">{{ errors.name[0] }}</small>

          <input v-model="form.cuit" class="form-control mt-2 mb-1" placeholder="CUIT" />
          <small class="text-danger" v-if="errors.cuit">{{ errors.cuit[0] }}</small>

          <input v-model="form.address" class="form-control mt-2" placeholder="Address" />
          <input v-model="form.phone" class="form-control mt-2" placeholder="Phone" />
        </div>

        <div class="modal-footer">
          <button class="btn btn-secondary" @click="closeModal">Cancelar</button>
          <button class="btn btn-primary" @click="saveCustomer">Guardar</button>
        </div>

      </div>
    </div>
  </div>
</template>
