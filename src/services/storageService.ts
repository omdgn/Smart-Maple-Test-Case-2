import type { ScheduleInstance } from "../models/schedule";
import { scheduleReponse } from "../constants/api";

/**
 * LocalStorage Service
 * Simulates backend API using browser localStorage
 * Provides CRUD operations with realistic delays and error simulation
 */
class StorageService {
  private readonly STORAGE_KEY = "schedule_data";
  private readonly MIN_DELAY = 300; // ms
  private readonly MAX_DELAY = 800; // ms

  /**
   * Initialize storage with mock data if empty
   */
  constructor() {
    this.initializeStorage();
  }

  /**
   * Initialize localStorage with default mock data
   */
  private initializeStorage(): void {
    const existingData = localStorage.getItem(this.STORAGE_KEY);
    if (!existingData) {
      // First time: load mock data from constants (force type for compatibility)
      this.saveToStorage(scheduleReponse.data as unknown as ScheduleInstance);
    }
  }

  /**
   * Get schedule data from localStorage
   */
  private getFromStorage(): ScheduleInstance {
    const data = localStorage.getItem(this.STORAGE_KEY);
    if (!data) {
      // Fallback to mock data (force type for compatibility)
      return scheduleReponse.data as unknown as ScheduleInstance;
    }
    return JSON.parse(data) as ScheduleInstance;
  }

  /**
   * Save schedule data to localStorage
   */
  private saveToStorage(schedule: ScheduleInstance): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(schedule));
  }

  /**
   * Simulate API delay (realistic network latency)
   */
  private async simulateDelay(): Promise<void> {
    const delay =
      Math.random() * (this.MAX_DELAY - this.MIN_DELAY) + this.MIN_DELAY;
    return new Promise((resolve) => setTimeout(resolve, delay));
  }

  /**
   * Simulate random API errors (optional, for testing error handling)
   * Set ERROR_RATE to 0 to disable error simulation
   * Uncomment in methods to enable
   */
  // private simulateError(): void {
  //   if (Math.random() < this.ERROR_RATE) {
  //     throw new Error("Simulated network error");
  //   }
  // }

  /**
   * Get full schedule data
   * Simulates GET /api/schedule/:id
   */
  async getSchedule(): Promise<ScheduleInstance> {
    await this.simulateDelay();
    // this.simulateError(); // Uncomment to enable error simulation
    return this.getFromStorage();
  }

  /**
   * Update schedule data
   * Used for bulk updates
   */
  async updateSchedule(schedule: ScheduleInstance): Promise<ScheduleInstance> {
    await this.simulateDelay();
    // this.simulateError(); // Uncomment to enable error simulation
    this.saveToStorage(schedule);
    return schedule;
  }

  /**
   * Clear storage (for testing)
   */
  clearStorage(): void {
    localStorage.removeItem(this.STORAGE_KEY);
  }

  /**
   * Reset to initial mock data (for testing)
   */
  resetStorage(): void {
    this.saveToStorage(scheduleReponse.data as unknown as ScheduleInstance);
  }
}

// Export singleton instance
export const storageService = new StorageService();
