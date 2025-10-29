import { Injectable } from '@angular/core';
import { faker } from '@faker-js/faker';

@Injectable({
  providedIn: 'root',
})
export class FakerService {
  constructor() {}

  generateRandomTask() {
    return {
      id: faker.string.uuid(),
      taskTitle: faker.lorem.sentence(),
      project: faker.company.name(),
      monday: faker.date.future().getHours().toFixed(2),
      tuesday: faker.date.future().getHours().toFixed(2),
      wednesday: faker.date.future().getHours().toFixed(2),
      thursday: faker.date.future().getHours().toFixed(2),
      friday:  faker.date.future().getHours().toFixed(2),
      weekTotal: faker.date.future().getHours().toFixed(2),
    }

  }
  generateRandomUser() {
    return {
      id: faker.string.uuid(),
      nom: faker.person.lastName(),
      prenom: faker.person.firstName(),
      email: faker.internet.email(),
      tele: faker.phone.number(),
      poste: faker.person.jobTitle(),
      role: faker.helpers.arrayElement(['ADMIN', 'MANAGER', 'DEVELOPER']),
      status: faker.helpers.arrayElement(['ENABLED', 'DISABLED']),
    };
  }

  generateRandomClient() {
    return {
      id: faker.string.uuid(),
      name: faker.person.fullName(),
      person: faker.number.int({ min: 100000, max: 1000000}),
      email: faker.internet.email(),
      tele: faker.phone.number(),
      status: faker.helpers.arrayElement(['ENABLED', 'DISABLED']),
      address: faker.location.streetAddress(),
    };
  }

  generateRandomProject() {
    return {
      id: faker.string.uuid(),
      name: faker.person.fullName(),
      description: faker.lorem.sentence(),
      client: faker.company.name(),
      createdOn: faker.date.anytime(),
      total: '00:00',
      projectType: faker.helpers.arrayElement(['INTERN_PROJECT', 'EXTERNAL_PROJECT']),
    };
  }

  generateRandomTasks(count: number) {
    const tasks = [];
    for (let i = 0; i < count; i++) {
      tasks.push(this.generateRandomTask());
    }
    return tasks;
  }
  generateRandomUsers(count: number) {
    const users = [];
    for (let i = 0; i < count; i++) {
      users.push(this.generateRandomUser());
    }
    return users;
  }

  generateRandomClients(count: number) {
    const clients = [];
    for (let i = 0; i < count; i++) {
      clients.push(this.generateRandomClient());
    }
    return clients;
  }

  generateRandomProjects(count: number) {
    const projects = [];
    for (let i = 0; i < count; i++) {
      projects.push(this.generateRandomProject());
    }
    return projects;
  }

  generateRandomBackgroundColor() {
    return  faker.helpers.arrayElement([
      '--blue-400',
      '--purple-400',
      '--green-400',
      '--red-400',
      '--yellow-400',
      '--indigo-400',
      '--pink-400',
      '--cyan-400',
      '--teal-400',
      '--orange-400',
    ])
  }

}
