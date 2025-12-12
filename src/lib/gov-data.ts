// Simulates a simple in-memory database for the governance feature.
// In a real application, this would be replaced with a proper database like Firestore, Postgres, etc.

import { Proposal, Vote, Comment, Activity, ProposalStatus, ProposalCategory } from './gov-types';
import { add, sub } from 'date-fns';

let proposals: Proposal[] = [];
let votes: Vote[] = [];
let comments: Comment[] = [];
let activityLog: Activity[] = [];

let isInitialized = false;

const mockUsers = {
    'user-1': { name: 'Alice', avatar: 'https://i.pravatar.cc/150?u=alice' },
    'user-2': { name: 'Bob', avatar: 'https://i.pravatar.cc/150?u=bob' },
    'user-3': { name: 'Charlie', avatar: 'https://i.pravatar.cc/150?u=charlie' },
    'node-A1B2': { name: 'Node Operator A1B2', avatar: 'https://i.pravatar.cc/150?u=node-A1B2' },
    'node-C3D4': { name: 'Node Operator C3D4', avatar: 'https://i.pravatar.cc/150?u=node-C3D4' },
};


const initializeMockData = () => {
    if (isInitialized) return;

    const now = new Date();

    proposals = [
        {
            id: 'prop-001',
            title: 'Q4 2024 Protocol Upgrade: "Orion"',
            description: `
### Summary
This proposal outlines the "Orion" protocol upgrade, focusing on enhancing network throughput and reducing latency.

### Key Features
- **Transaction Pipelining:** Introduce parallel processing for transaction validation.
- **State Pruning:** Implement more aggressive state pruning to reduce node storage requirements.
- **Consensus Optimization:** Refine the consensus mechanism to decrease block finality time.

### Rollout Plan
- **Phase 1:** Devnet deployment (4 weeks)
- **Phase 2:** Testnet stress testing (6 weeks)
- **Phase 3:** Mainnet activation
            `,
            category: 'Upgrade',
            createdBy: 'node-A1B2',
            creatorAvatar: mockUsers['node-A1B2'].avatar,
            createdAt: sub(now, { days: 10 }).toISOString(),
            deadline: add(now, { days: 4 }).toISOString(),
            status: 'active',
            votes: { for: 125, against: 12, abstain: 8 },
            comments: [],
            isFeatured: true,
        },
        {
            id: 'prop-002',
            title: 'Adjust pNode Staking Requirements',
            description: `
To improve network decentralization, this proposal suggests lowering the minimum staking requirement for new pNodes from 500 XAN to 350 XAN.

**Rationale:** A lower barrier to entry will encourage more independent operators to join the network.
            `,
            category: 'Node Policy',
            createdBy: 'user-2',
            creatorAvatar: mockUsers['user-2'].avatar,
            createdAt: sub(now, { days: 5 }).toISOString(),
            deadline: add(now, { days: 10 }).toISOString(),
            status: 'active',
            votes: { for: 88, against: 45, abstain: 20 },
            comments: [],
        },
        {
            id: 'prop-003',
            title: 'Ecosystem Grant: Project Nebula',
            description: `This proposal is for a 25,000 XAN grant from the ecosystem fund to "Project Nebula," a decentralized storage solution building on the Xandeum network.`,
            category: 'Finance',
            createdBy: 'user-1',
            creatorAvatar: mockUsers['user-1'].avatar,
            createdAt: sub(now, { days: 20 }).toISOString(),
            deadline: sub(now, { days: 6 }).toISOString(),
            status: 'passed',
            votes: { for: 210, against: 15, abstain: 5 },
            comments: [],
        },
        {
            id: 'prop-004',
            title: 'Implement Dark Mode on Explorer',
            description: `Request to add a dark mode theme to the official pNode Pulse dashboard for improved UX in low-light environments.`,
            category: 'UI/UX',
            createdBy: 'user-3',
            creatorAvatar: mockUsers['user-3'].avatar,
            createdAt: sub(now, { days: 30 }).toISOString(),
            deadline: sub(now, { days: 16 }).toISOString(),
            status: 'passed',
            votes: { for: 350, against: 2, abstain: 3 },
            comments: [],
        },
        {
            id: 'prop-005',
            title: 'Increase RPC Rate Limits',
            description: `This technical proposal suggests increasing the default rate limits on public RPC endpoints to better support high-traffic dApps.`,
            category: 'Protocol',
            createdBy: 'node-C3D4',
            creatorAvatar: mockUsers['node-C3D4'].avatar,
            createdAt: sub(now, { days: 12 }).toISOString(),
            deadline: sub(now, { days: 2 }).toISOString(),
            status: 'rejected',
            votes: { for: 50, against: 110, abstain: 15 },
            comments: [],
        },
    ];

    comments = [
        { id: 'com-001', proposalId: 'prop-001', authorId: 'user-2', authorName: 'Bob', authorAvatar: mockUsers['user-2'].avatar, content: 'Great proposal! The transaction pipelining is a much-needed feature.', timestamp: sub(now, { days: 8 }).toISOString() },
        { id: 'com-002', proposalId: 'prop-001', authorId: 'user-1', authorName: 'Alice', authorAvatar: mockUsers['user-1'].avatar, content: 'What are the estimated hardware impacts of the state pruning changes?', timestamp: sub(now, { days: 7 }).toISOString() },
    ];
    
    proposals.find(p => p.id === 'prop-001')!.comments = comments;

    activityLog = [
        { id: 'act-1', type: 'PROPOSAL_CREATED', timestamp: sub(now, { days: 5 }).toISOString(), details: { proposalId: 'prop-002', proposalTitle: 'Adjust pNode Staking Requirements' } },
        { id: 'act-2', type: 'PROPOSAL_PASSED', timestamp: sub(now, { days: 6 }).toISOString(), details: { proposalId: 'prop-003', proposalTitle: 'Ecosystem Grant: Project Nebula' } },
        { id: 'act-3', type: 'VOTE_CAST', timestamp: sub(now, { days: 7 }).toISOString(), details: { proposalId: 'prop-001', proposalTitle: 'Q4 2024 Protocol Upgrade: "Orion"', voterId: 'user-1', voteType: 'for' } },
        { id: 'act-4', type: 'COMMENT_ADDED', timestamp: sub(now, { days: 7 }).toISOString(), details: { proposalId: 'prop-001', proposalTitle: 'Q4 2024 Protocol Upgrade: "Orion"', authorName: 'Alice' } },
        { id: 'act-5', type: 'PROPOSAL_REJECTED', timestamp: sub(now, { days: 2 }).toISOString(), details: { proposalId: 'prop-005', proposalTitle: 'Increase RPC Rate Limits' } },
    ];


    isInitialized = true;
};

// Initialize data on first import
initializeMockData();

// --- API Functions ---

export const getProposals = (): Proposal[] => {
    // Simulate status updates based on deadlines
    const now = new Date();
    proposals.forEach(p => {
        if (p.status === 'active' && new Date(p.deadline) < now) {
            p.status = p.votes.for > p.votes.against ? 'passed' : 'rejected';
        }
    });
    return proposals.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

export const getProposalById = (id: string): Proposal | undefined => {
    return proposals.find(p => p.id === id);
};

export const createProposal = (data: Omit<Proposal, 'id' | 'createdAt' | 'status' | 'votes' | 'comments' | 'creatorAvatar'>): Proposal => {
    const newProposal: Proposal = {
        ...data,
        id: `prop-${String(Date.now()).slice(-4)}`,
        createdAt: new Date().toISOString(),
        status: 'pending', // Or 'active' directly
        votes: { for: 0, against: 0, abstain: 0 },
        comments: [],
        creatorAvatar: mockUsers[data.createdBy as keyof typeof mockUsers]?.avatar || mockUsers['user-1'].avatar,
    };
    proposals.unshift(newProposal);
    activityLog.unshift({
        id: `act-${Date.now()}`,
        type: 'PROPOSAL_CREATED',
        timestamp: new Date().toISOString(),
        details: {
            proposalId: newProposal.id,
            proposalTitle: newProposal.title,
        }
    });
    return newProposal;
};

export const addVote = (proposalId: string, vote: Omit<Vote, 'id' | 'timestamp' | 'proposalId'>): Proposal | undefined => {
    const proposal = getProposalById(proposalId);
    if (!proposal || proposal.status !== 'active') return undefined;

    // Simple logic: don't allow duplicate votes from same voterId
    if (votes.some(v => v.proposalId === proposalId && v.voterId === vote.voterId)) {
        // In a real app, you might change the vote instead
        return proposal;
    }

    const newVote: Vote = {
        ...vote,
        id: `vote-${Date.now()}`,
        timestamp: new Date().toISOString(),
        proposalId,
    };
    votes.push(newVote);
    
    proposal.votes[vote.decision] += vote.weight;

    activityLog.unshift({
        id: `act-${Date.now()}`,
        type: 'VOTE_CAST',
        timestamp: new Date().toISOString(),
        details: {
            proposalId: proposal.id,
            proposalTitle: proposal.title,
            voterId: vote.voterId,
            voteType: vote.decision,
        }
    });

    return proposal;
};

export const addComment = (proposalId: string, commentData: Omit<Comment, 'id' | 'timestamp' | 'proposalId'>): Comment | undefined => {
    const proposal = getProposalById(proposalId);
    if (!proposal) return undefined;
    
    const newComment: Comment = {
        ...commentData,
        id: `com-${Date.now()}`,
        timestamp: new Date().toISOString(),
        proposalId,
    };

    proposal.comments.push(newComment);
    
    activityLog.unshift({
        id: `act-${Date.now()}`,
        type: 'COMMENT_ADDED',
        timestamp: new Date().toISOString(),
        details: {
            proposalId: proposal.id,
            proposalTitle: proposal.title,
            authorName: newComment.authorName,
        }
    });

    return newComment;
}

export const getActivityLog = (): Activity[] => {
    return activityLog.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
};
