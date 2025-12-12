export type ProposalStatus = 'active' | 'passed' | 'rejected' | 'cancelled' | 'pending';
export type ProposalCategory = 'Protocol' | 'Node Policy' | 'Ecosystem' | 'Upgrade' | 'Finance' | 'UI/UX';
export type VoteType = 'for' | 'against' | 'abstain';

export interface Vote {
  id: string;
  proposalId: string;
  voterId: string; // Could be a user ID or pNode ID
  decision: VoteType;
  weight: number; // Synthetic weight, e.g., 1 for all
  timestamp: string;
}

export interface Comment {
  id: string;
  proposalId: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  content: string; // Markdown content
  timestamp: string;
}

export interface Proposal {
  id: string;
  title: string;
  description: string; // Markdown content
  category: ProposalCategory;
  createdBy: string; // Node ID or username
  creatorAvatar: string;
  createdAt: string;
  deadline: string;
  status: ProposalStatus;
  votes: {
    for: number;
    against: number;
    abstain: number;
  };
  comments: Comment[];
  isFeatured?: boolean;
}

export interface Activity {
    id: string;
    type: 'PROPOSAL_CREATED' | 'VOTE_CAST' | 'PROPOSAL_PASSED' | 'PROPOSAL_REJECTED' | 'COMMENT_ADDED';
    timestamp: string;
    details: {
        proposalId: string;
        proposalTitle: string;
        voterId?: string;
        voteType?: VoteType;
        authorName?: string;
    };
}
