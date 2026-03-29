import { EventEmitter } from "events";

export type PipelineStage =
  | "INGESTED"
  | "AI_ENRICHING"
  | "CLASSIFIED"
  | "ROUTING"
  | "SLA_ASSIGNED"
  | "READY";

export interface PipelineEvent {
  type: "pipeline_stage";
  complaintId: string;
  channel: string;
  subChannel: string | null;
  product: string;
  severity: string;
  stage: PipelineStage;
  stageIndex: number;
  totalStages: number;
  timestamp: string;
  meta?: Record<string, unknown>;
}

export interface ComplaintCreatedEvent {
  type: "complaint_created";
  complaint: Record<string, unknown>;
  timestamp: string;
}

export interface ComplaintUpdatedEvent {
  type: "complaint_updated";
  complaintId: string;
  changes: Record<string, unknown>;
  timestamp: string;
}

export type StreamEvent = PipelineEvent | ComplaintCreatedEvent | ComplaintUpdatedEvent;

class EventBus extends EventEmitter {
  emit(event: string, payload: StreamEvent): boolean {
    return super.emit(event, payload);
  }

  on(event: string, listener: (payload: StreamEvent) => void): this {
    return super.on(event, listener);
  }
}

export const eventBus = new EventBus();
eventBus.setMaxListeners(100);
