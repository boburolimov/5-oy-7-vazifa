import { changeLocalData } from "./local-data.js";
import { getAll } from "./request.js";
import { ui } from "./ui.js";

const elOfflinePage = document.getElementById("offlinePage");
const elFilterTypeSelect = document.getElementById("filterTypeSelect");
const elFilterVallueSelect = document.getElementById("filterValueSelect");
const elSearchInput = document.getElementById("searchInput");

let backendData = null;
let worker = new Worker("./worker.js");

let filterKey = null;
let filterValue = null;

window.addEventListener("DOMContentLoaded", () => {
  if (window.navigator.onLine === false) {
    elOfflinePage.classList.remove("hidden");
  } else {
    elOfflinePage.classList.add("hidden");
  }

  getAll()
    .then((res) => {
      backendData = res;
changeLocalData(backendData.data)

    })
    .catch((error) => {
      alert(error.message);
    });
});

elFilterTypeSelect.addEventListener("change", (evt) => {
  const value = evt.target[evt.target.selectedIndex].value;
  filterKey = value;
  worker.postMessage({
    functionName: "filterByType",
    params: [backendData.data, value],
  });
});

elFilterVallueSelect.addEventListener("change", (evt) => {
  const value = evt.target[evt.target.selectedIndex].value;
  filterValue = value;

  const elContainer = document.getElementById("container");
  elContainer.innerHTML = null;

  if (filterValue === "All") {
    ui(backendData.data);
    return;
  }

  if (filterKey && filterValue) {
    getAll(`?${filterKey}=${filterValue}`)
      .then((res) => {
        backendData = res;
        ui(backendData.data);
      })
      .catch((error) => {
        console.log("Malumotni natogri olib kelindi " + error.message);
      });
  }
});

elSearchInput.addEventListener("input", (evt) => {
  const key = evt.target.value;
  worker.postMessage({
    functionName: "search",
    params: [backendData.data, key],
  });
});

worker.addEventListener("message", (evt) => {
  const response = evt.data;

  if (evt.data.target === "filterByType") {
    const result = evt.data
    elFilterVallueSelect.classList.remove("hidden");
    elFilterVallueSelect.innerHTML = "";  
    const option = document.createElement("option");
    option.selected = true;
    option.disabled = true;
    option.textContent = "All";
    elFilterVallueSelect.appendChild(option);

    result.forEach((element) => {
      const option = document.createElement("option");
      option.textContent = element;
      option.value = element;
      elFilterVallueSelect.appendChild(option);
    });
  } else if (evt.data.target === "search") {
    const elContainer = document.getElementById("container");
    elContainer.innerHTML = "";
    if (response.result.length > 0) {
      ui(response.result);
    } else {
      alert("no data");
    }
  }
});

window.addEventListener("online", () => {
  elOfflinePage.classList.add("hidden");
});

window.addEventListener("offline", () => {
  elOfflinePage.classList.remove("hidden");
});
