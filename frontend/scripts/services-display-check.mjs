import assert from "node:assert/strict";
import { displayedServices, serviceNumber } from "../src/components/services/serviceDisplay.js";

const services = Array.from({ length: 11 }, (_, index) => ({ id: index + 1 }));
assert.deepEqual(displayedServices(services, true).map((service) => service.id), [1, 2, 3, 4, 5, 6]);
assert.equal(displayedServices(services).length, 11);
assert.deepEqual([0, 5, 9, 10].map(serviceNumber), ["01", "06", "10", "11"]);
assert.equal(serviceNumber(displayedServices(services.slice(1), true).findIndex((service) => service.id === 2)), "01");
