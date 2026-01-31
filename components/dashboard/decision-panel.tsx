'use client';

import { Bot, CheckCircle2, AlertCircle, Clock, Lightbulb, ChevronDown, ShieldAlert, ShieldCheck } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { cn } from '@/lib/utils';
import type { AgentDecision, DecisionAction } from '@/lib/types';
import { useState } from 'react';

interface DecisionPanelProps {
  decision: AgentDecision;
  patientName: string;
  onApprove?: () => void;
  onReject?: () => void;
}

const getActionLabel = (action: DecisionAction): string => {
  switch (action) {
    case 'escalate_to_icu':
      return 'Escalate to ICU';
    case 'continue_observation':
      return 'Continue Observation';
    case 'escalate_priority':
      return 'Escalate Priority';
    case 'request_consult':
      return 'Request Consult';
    case 'reassess_in_30':
      return 'Reassess in 30 min';
    case 'reassess_in_60':
      return 'Reassess in 60 min';
    case 'discharge_ready':
      return 'Discharge Ready';
    default:
      return action;
  }
};

const getUrgencyStyles = (urgency: AgentDecision['urgency']) => {
  switch (urgency) {
    case 'immediate':
      return {
        badge: 'bg-destructive text-destructive-foreground',
        border: 'border-destructive/50',
        glow: 'shadow-destructive/20',
      };
    case 'soon':
      return {
        badge: 'bg-chart-3 text-foreground',
        border: 'border-chart-3/50',
        glow: 'shadow-chart-3/20',
      };
    default:
      return {
        badge: 'bg-primary text-primary-foreground',
        border: 'border-primary/50',
        glow: '',
      };
  }
};

export function DecisionPanel({ decision, patientName, onApprove, onReject }: DecisionPanelProps) {
  const [isAlternativesOpen, setIsAlternativesOpen] = useState(false);
  const urgencyStyles = getUrgencyStyles(decision.urgency);
  
  const formatTime = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <Card className={cn(
      'border-2 bg-card',
      urgencyStyles.border,
      decision.urgency === 'immediate' && 'shadow-lg shadow-destructive/10'
    )}>
      <CardHeader className="border-b border-border pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/20">
              <Bot className="h-4 w-4 text-primary" />
            </div>
            <div>
              <CardTitle className="text-sm font-semibold text-foreground">Decision Agent</CardTitle>
              <p className="text-xs text-muted-foreground">AI-assisted recommendation</p>
            </div>
          </div>
          <Badge className={cn('uppercase', urgencyStyles.badge)}>
            {decision.urgency}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 pt-4">
        {/* Recommended Action */}
        <div className="rounded-lg bg-muted/50 p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Recommended Action for {patientName}
          </p>
          <p className="mt-2 text-xl font-bold text-foreground">
            {getActionLabel(decision.recommended_action)}
          </p>
          <div className="mt-2 flex items-center gap-4 text-sm">
            <span className="flex items-center gap-1 text-muted-foreground">
              <Clock className="h-3.5 w-3.5" />
              {formatTime(decision.timestamp)}
            </span>
            <span className="text-muted-foreground">
              Confidence: <span className="font-semibold text-foreground">{Math.round(decision.confidence * 100)}%</span>
            </span>
          </div>
        </div>

        {/* Key Factors */}
        <div>
          <p className="mb-2 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            <AlertCircle className="h-3.5 w-3.5" />
            Key Factors
          </p>
          <ul className="space-y-1.5">
            {decision.key_factors.map((factor, idx) => (
              <li key={idx} className="flex items-start gap-2 text-sm text-foreground">
                <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-primary" />
                {factor}
              </li>
            ))}
          </ul>
        </div>

        {/* Reasoning */}
        <div>
          <p className="mb-2 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            <Lightbulb className="h-3.5 w-3.5" />
            Reasoning
          </p>
          <ul className="space-y-1.5">
            {decision.reasoning.map((reason, idx) => (
              <li key={idx} className="text-sm text-muted-foreground">
                {idx + 1}. {reason}
              </li>
            ))}
          </ul>
        </div>

        {/* Devil's Advocate / Clinical Red Team */}
        <div className="rounded-lg border border-border bg-muted/30 p-3 space-y-3">
          <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            <ShieldAlert className="h-3.5 w-3.5 text-chart-3" />
            Devil{"'"}s Advocate Check
          </p>
          
          {/* Skeptical Counterpoint */}
          <div className="rounded-md border border-chart-3/30 bg-chart-3/5 p-2.5">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-chart-3 mb-1">
              Counter-Argument
            </p>
            <p className="text-sm text-muted-foreground italic">
              {'"'}{decision.clinical_red_team.skeptical_counterpoint}{'"'}
            </p>
          </div>
          
          {/* Defense Rebuttal */}
          <div className="rounded-md border border-success/30 bg-success/5 p-2.5">
            <p className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-success mb-1">
              <ShieldCheck className="h-3 w-3" />
              Defense
            </p>
            <p className="text-sm text-foreground">
              {decision.clinical_red_team.defense_rebuttal}
            </p>
          </div>
        </div>

        {/* Alternatives */}
        {decision.alternatives.length > 0 && (
          <Collapsible open={isAlternativesOpen} onOpenChange={setIsAlternativesOpen}>
            <CollapsibleTrigger asChild>
              <Button 
                variant="ghost" 
                size="sm" 
                className="w-full justify-between border border-border bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <span>Alternative Actions ({decision.alternatives.length})</span>
                <ChevronDown className={cn(
                  'h-4 w-4 transition-transform',
                  isAlternativesOpen && 'rotate-180'
                )} />
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="mt-2 space-y-2">
              {decision.alternatives.map((alt, idx) => (
                <div key={idx} className="rounded-lg border border-border bg-muted/30 p-3">
                  <p className="text-sm font-medium text-foreground">
                    {getActionLabel(alt.action)}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">{alt.reasoning}</p>
                </div>
              ))}
            </CollapsibleContent>
          </Collapsible>
        )}

        {/* Approval Actions */}
        {decision.requires_clinician_approval && (
          <div className="flex gap-2 border-t border-border pt-4">
            <Button 
              className="flex-1 gap-2 bg-success text-success-foreground hover:bg-success/90"
              onClick={onApprove}
            >
              <CheckCircle2 className="h-4 w-4" />
              Approve
            </Button>
            <Button 
              variant="outline" 
              className="flex-1 border-border bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground"
              onClick={onReject}
            >
              Override
            </Button>
          </div>
        )}
        
        {!decision.requires_clinician_approval && (
          <div className="flex items-center gap-2 rounded-lg bg-muted/30 p-3 text-sm text-muted-foreground">
            <CheckCircle2 className="h-4 w-4 text-success" />
            <span>Auto-approved - Low risk recommendation</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
