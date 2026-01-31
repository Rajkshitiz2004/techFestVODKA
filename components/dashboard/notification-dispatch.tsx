"use client";

import React from "react";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Send,
  MessageSquare,
  Bell,
  FileText,
  CheckCircle2,
  Clock,
  User,
  Radio,
  ArrowUpCircle,
  Eye,
  PauseCircle,
} from "lucide-react";
import type {
  NotificationPayload,
  RecipientRole,
  UrgencyFlag,
  NotificationChannel,
} from "@/lib/types";

interface NotificationDispatchProps {
  notifications: NotificationPayload[];
}

const roleLabels: Record<RecipientRole, string> = {
  BEDSIDE_NURSE: "Bedside Nurse",
  CHARGE_NURSE: "Charge Nurse",
  RRT_LEAD: "RRT Lead",
  BED_MANAGER: "Bed Manager",
};

const roleColors: Record<RecipientRole, string> = {
  BEDSIDE_NURSE: "bg-chart-2/20 text-chart-2 border-chart-2/30",
  CHARGE_NURSE: "bg-chart-1/20 text-chart-1 border-chart-1/30",
  RRT_LEAD: "bg-chart-4/20 text-chart-4 border-chart-4/30",
  BED_MANAGER: "bg-chart-3/20 text-chart-3 border-chart-3/30",
};

const urgencyColors: Record<UrgencyFlag, string> = {
  ROUTINE: "bg-muted text-muted-foreground",
  ASAP: "bg-warning/20 text-warning border-warning/30",
  STAT: "bg-critical/20 text-critical border-critical/30 animate-pulse",
};

const channelIcons: Record<NotificationChannel, React.ReactNode> = {
  EMR_NOTE: <FileText className="h-3.5 w-3.5" />,
  PAGER_TEXT: <MessageSquare className="h-3.5 w-3.5" />,
  HUD_ALERT: <Bell className="h-3.5 w-3.5" />,
};

const channelLabels: Record<NotificationChannel, string> = {
  EMR_NOTE: "EMR Note",
  PAGER_TEXT: "Pager",
  HUD_ALERT: "HUD Alert",
};

// Infer action type from role routing logic
type ActionType = 'ESCALATE' | 'OBSERVE' | 'CAPACITY';

const getActionType = (role: RecipientRole): ActionType => {
  switch (role) {
    case 'RRT_LEAD':
    case 'CHARGE_NURSE':
      return 'ESCALATE';
    case 'BED_MANAGER':
      return 'CAPACITY';
    case 'BEDSIDE_NURSE':
    default:
      return 'OBSERVE';
  }
};

const actionTypeConfig: Record<ActionType, { icon: React.ReactNode; label: string; color: string }> = {
  ESCALATE: { 
    icon: <ArrowUpCircle className="h-3 w-3" />, 
    label: 'Escalation',
    color: 'text-critical'
  },
  OBSERVE: { 
    icon: <Eye className="h-3 w-3" />, 
    label: 'Monitor',
    color: 'text-chart-2'
  },
  CAPACITY: { 
    icon: <PauseCircle className="h-3 w-3" />, 
    label: 'Capacity',
    color: 'text-chart-3'
  },
};

export function NotificationDispatch({
  notifications,
}: NotificationDispatchProps) {
  const [filter, setFilter] = useState<"all" | "pending" | "acknowledged">(
    "all"
  );
  const [roleFilter, setRoleFilter] = useState<RecipientRole | "all">("all");

  const filteredNotifications = notifications.filter((n) => {
    const statusMatch =
      filter === "all" ||
      (filter === "pending" && !n.acknowledged_by) ||
      (filter === "acknowledged" && n.acknowledged_by);
    const roleMatch = roleFilter === "all" || n.recipient_role === roleFilter;
    return statusMatch && roleMatch;
  });

  const pendingCount = notifications.filter((n) => !n.acknowledged_by).length;
  const statCount = notifications.filter(
    (n) => n.urgency_flag === "STAT" && !n.acknowledged_by
  ).length;

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Radio className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-lg font-semibold text-foreground">
                Notification Dispatch
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                SBAR-Lite: [LEVEL] Context -&gt; Action
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {statCount > 0 && (
              <Badge
                variant="outline"
                className="bg-critical/20 text-critical border-critical/30 animate-pulse"
              >
                {statCount} STAT
              </Badge>
            )}
            {pendingCount > 0 && (
              <Badge
                variant="outline"
                className="bg-warning/20 text-warning border-warning/30"
              >
                {pendingCount} Pending
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Filters */}
        <div className="flex gap-2">
          <Select
            value={filter}
            onValueChange={(v) =>
              setFilter(v as "all" | "pending" | "acknowledged")
            }
          >
            <SelectTrigger className="w-[140px] h-8 text-xs bg-secondary border-border">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="acknowledged">Acknowledged</SelectItem>
            </SelectContent>
          </Select>
          <Select
            value={roleFilter}
            onValueChange={(v) => setRoleFilter(v as RecipientRole | "all")}
          >
            <SelectTrigger className="w-[150px] h-8 text-xs bg-secondary border-border">
              <SelectValue placeholder="Recipient" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Recipients</SelectItem>
              <SelectItem value="BEDSIDE_NURSE">Bedside Nurse</SelectItem>
              <SelectItem value="CHARGE_NURSE">Charge Nurse</SelectItem>
              <SelectItem value="RRT_LEAD">RRT Lead</SelectItem>
              <SelectItem value="BED_MANAGER">Bed Manager</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Notification List */}
        <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
          {filteredNotifications.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground text-sm">
              No notifications match current filters
            </div>
          ) : (
            filteredNotifications.map((notification) => {
              const actionType = getActionType(notification.recipient_role);
              const actionConfig = actionTypeConfig[actionType];
              
              return (
                <div
                  key={notification.id}
                  className={`p-3 rounded-lg border ${
                    notification.urgency_flag === "STAT" && !notification.acknowledged_by
                      ? "border-critical/50 bg-critical/5"
                      : notification.urgency_flag === "ASAP" && !notification.acknowledged_by
                        ? "border-warning/30 bg-warning/5"
                        : "border-border bg-secondary/50"
                  }`}
                >
                  {/* Header Row */}
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Badge
                        variant="outline"
                        className={`text-[10px] px-1.5 py-0 ${urgencyColors[notification.urgency_flag]}`}
                      >
                        {notification.urgency_flag}
                      </Badge>
                      <span className={`flex items-center gap-1 text-[10px] font-medium ${actionConfig.color}`}>
                        {actionConfig.icon}
                        {actionConfig.label}
                      </span>
                      <Badge
                        variant="outline"
                        className={`text-[10px] px-1.5 py-0 ${roleColors[notification.recipient_role]}`}
                      >
                        {roleLabels[notification.recipient_role]}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                        {channelIcons[notification.channel]}
                        {channelLabels[notification.channel]}
                      </span>
                      <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {formatTime(notification.timestamp)}
                      </span>
                    </div>
                  </div>

                  {/* Patient Reference */}
                  <div className="text-[11px] text-muted-foreground mb-1.5">
                    Re: {notification.patient_id}
                  </div>

                  {/* Message */}
                  <p className="text-sm text-foreground leading-relaxed mb-2 font-medium">
                    {notification.suggested_message}
                  </p>

                  {/* Footer */}
                  <div className="flex items-center justify-between pt-2 border-t border-border/50">
                    {notification.acknowledged_by ? (
                      <div className="flex items-center gap-1.5 text-[11px] text-success">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>
                          Acknowledged by {notification.acknowledged_by}
                        </span>
                        <span className="text-muted-foreground">
                          at{" "}
                          {notification.acknowledged_at &&
                            formatTime(notification.acknowledged_at)}
                        </span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5 text-[11px] text-warning">
                        <Clock className="h-3.5 w-3.5" />
                        <span>Awaiting acknowledgment</span>
                      </div>
                    )}

                    {!notification.acknowledged_by && (
                      <div className="flex gap-1.5">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-6 px-2 text-[10px]"
                        >
                          <User className="h-3 w-3 mr-1" />
                          Reassign
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-6 px-2 text-[10px] bg-primary/10 border-primary/30 text-primary hover:bg-primary/20"
                        >
                          <Send className="h-3 w-3 mr-1" />
                          Resend
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Summary Footer */}
        <div className="pt-3 border-t border-border">
          <div className="grid grid-cols-4 gap-2 text-center">
            <div className="p-2 rounded bg-secondary/50">
              <div className="text-lg font-semibold text-foreground">
                {notifications.length}
              </div>
              <div className="text-[10px] text-muted-foreground">Total</div>
            </div>
            <div className="p-2 rounded bg-secondary/50">
              <div className="text-lg font-semibold text-success">
                {notifications.filter((n) => n.acknowledged_by).length}
              </div>
              <div className="text-[10px] text-muted-foreground">Acknowledged</div>
            </div>
            <div className="p-2 rounded bg-secondary/50">
              <div className="text-lg font-semibold text-warning">
                {notifications.filter((n) => !n.acknowledged_by).length}
              </div>
              <div className="text-[10px] text-muted-foreground">Pending</div>
            </div>
            <div className="p-2 rounded bg-secondary/50">
              <div className="text-lg font-semibold text-critical">
                {
                  notifications.filter(
                    (n) => n.urgency_flag === "STAT" && !n.acknowledged_by
                  ).length
                }
              </div>
              <div className="text-[10px] text-muted-foreground">STAT Pending</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
