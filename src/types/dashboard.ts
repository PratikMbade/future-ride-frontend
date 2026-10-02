export type IncomeType ='total-income'| 'direct' | 'generation' | 'auto-upgrade-holding' | 'laps-credit' | 'lost-income'
export type MemberStatus = 'active' | 'inactive'
export type PackageStatus = 'active' | 'expired' | 'pending'

export interface DashboardUser {
  userId: string
  walletAddress: string
  referralCode: string
  referralLink: string
  referredBy: string
  referrerId: string
  currentPackage: string
  highestPackage: string
  walletBalance: number
  status: MemberStatus
  joinDate: string
}

export interface NetworkStats {
  directTeam: number
  totalCommunity: number
  activeTeam: number
  totalReferrals: number
}

export interface EarningsStats {
  total: number
  today: number
  direct: number
  generation: number
  upgrade: number
  lost: number
}

export interface IncomeRecord {
  id: string
  fromWallet: string
  amount: number
  incomeType: IncomeType
  level: number
  date: string
}

export interface PackageRecord {
  id: string
  packageName: string
  amount: number
  purchaseDate: string
  status: PackageStatus
}

export interface DirectTeamMember {
  id: string
  walletAddress: string
  package: string
  joinDate: string
  status: MemberStatus
}

export interface GenerationTreeNode {
  id: string
  walletAddress: string
  package: string
  level: number
  joinDate: string
  children: GenerationTreeNode[]
}

export interface UserPreview {
  walletAddress: string
  package: string
  directTeamCount: number
  communityCount: number
  totalEarnings: number
  directIncome: number
  generationIncome: number
  upgradeIncome: number
  lostIncome: number
  generationTree: GenerationTreeNode
}

export interface SparklineData {
  value: number
}

export interface DashboardData {
  user: DashboardUser
  networkStats: NetworkStats
  earningsStats: EarningsStats
  recentIncome: IncomeRecord[]
  sparklines: {
    direct: SparklineData[]
    generation: SparklineData[]
    upgrade: SparklineData[]
    lost: SparklineData[]
  }
  todayDistribution: {
    direct: number
    generation: number
    upgrade: number
  }
}


export interface DirectTeamMember {
  id: string
  rank: number
  userAddress: string
  contractRegId: number | null
  isRegistered: boolean
  joinedAt: string
  highestPackage: number
  packageName: string
  directTeam: number
  totalTeam:number

  // income breakdown
  directIncome: number
  generationIncome: number
  lapsIncome: number
  royaltyIncome: number
  totalIncome: number
}

export interface DirectTeamResponse {
  success: boolean
  total: number
  page: number
  pageSize: number
  totalPages: number
  members: DirectTeamMember[]
}

export interface GenerationTeamMember {
  id: string
  rank: number
  userAddress: string
  contractRegId: number | null
  referralAddress: string | null
  uplineAddress:string
  isRegistered: boolean
  joinedAt: string
  generationLevel: number
  highestPackage: number
  packageName: string

  directIncome: number
  generationIncome: number
  lapsIncome: number
  royaltyIncome: number
  totalIncome: number
}

export interface GenerationTeamResponse {
  success: boolean
  total: number
  page: number
  pageSize: number
  totalPages: number
  members: GenerationTeamMember[]
}

export interface TotalTeamMember {
  id: string
  rank: number
  userAddress: string
  contractRegId: number | null
  referralAddress: string | null
  isRegistered: boolean
  joinedAt: string
  level: number
  highestPackage: number
  packageName: string

  directIncome: number
  generationIncome: number
  lapsIncome: number
  royaltyIncome: number
  totalIncome: number
}

export interface TotalTeamResponse {
  success: boolean
  total: number
  page: number
  pageSize: number
  totalPages: number
  members: TotalTeamMember[]
}

export interface DirectIncomeRecord {
  id: string
  contractRegId: number | null
  fromUserAddress: string
  packageNumber: number
  packageName: string
  amount: number
  creditedAt: string
  transactionHash: string
}

export interface DirectIncomeResponse {
  success: boolean
  total: number
  page: number
  pageSize: number
  totalPages: number
  records: DirectIncomeRecord[]
}

export interface GenerationIncomeRecord {
  id: string
  contractRegId: number | null
  fromUserAddress: string
  packageNumber: number
  packageName: string
  amount: number
  level: number
  creditedAt: string
  transactionHash: string
}

export interface GenerationIncomeResponse {
  success: boolean
  total: number
  page: number
  pageSize: number
  totalPages: number
  records: GenerationIncomeRecord[]
}

export interface LapsIncomeRecord {
  id: string
  contractRegId: number | null
  fromUserAddress: string
  packageNumber: number
  packageName: string
  level:number
  amount: number
  creditedAt: string
  transactionHash: string
}

export interface LapsIncomeResponse {
  success: boolean
  total: number
  page: number
  pageSize: number
  totalPages: number
  records: LapsIncomeRecord[]
}


export interface UpgradeHoldingRecord {
  id: string
  contractRegId: number | null
  userAddress: string
  fromUserAddress: string
  packageNumber: number
  amount: number
  level: number
  time: string
  transactionHash: string
}

export interface UpgradeHoldingResponse {
  success: boolean
  total: number
  page: number
  pageSize: number
  totalPages: number
  records: UpgradeHoldingRecord[]
}

export interface LostIncomeRecord {
  id: string
  contractRegId: number | null
  fromAddress: string
  redirectedToAddress: string
  packageNumber: number
  packageName: string
  amount: number
  level: number
  missedAt: string
  transactionHash: string
}

export interface LostIncomeResponse {
  success: boolean
  total: number
  page: number
  pageSize: number
  totalPages: number
  records: LostIncomeRecord[]
}

export interface LevelIncomeRecord {
  id: string
  contractRegId: number | null
  fromUserAddress: string
  packageNumber: number
  packageName: string
  amount: number
  level: number
  creditedAt: string
  transactionHash: string
}

export interface LevelIncomeResponse {
  success: boolean
  total: number
  page: number
  pageSize: number
  totalPages: number
  records: LevelIncomeRecord[]
}

export interface LevelLostIncomeRecord {
  id: string
  contractRegId: number | null
  lostAddress: string
  fromAddress: string
  packageNumber: number
  packageName: string
  amount: number
  level: number
  missedAt: string
  transactionHash: string
}

export interface LevelLostIncomeResponse {
  success: boolean
  total: number
  page: number
  pageSize: number
  totalPages: number
  records: LevelLostIncomeRecord[]
}

// ─── GET /api/preview/:userAddress/info ────────────────────
// Summary lookup — any registered address, DB-only totals (no live
// on-chain balances, unlike the logged-in user's own dashboard).
export interface UserIncomeLookupInfo {
  success: boolean
  userAddress: string
  contractRegId: number | null
  isRegistered: boolean
  joinedAt: string
  highestPackage: number
  packageName: string
  packagePurchaseDate: string
  referredBy: string | null
  referredByContractRegId: string | null
  referralLink: string
  directTeamCount: number
  totalCommunityTeam: number
  directIncome: number
  generationIncome: number
  lapsIncome: number
  levelIncome: number
  levelLapseIncome: number
  lostIncome: number
  upgradeHoldingIncome: number
}

export interface DubaiTourRequirementStat {
  required: number
  current: number
  met: boolean
}

export interface DubaiTourDirectTeamRequirement {
  met: boolean
  qualifyingDirectReferrals: {
    required: number
    packagesRequiredPerReferral: number
    current: number
    met: boolean
  }
  totalDirectPackageValue: {
    required: number
    current: number
    met: boolean
  }
}

export interface DubaiTourEligibilityResponse {
  success: boolean
  eligible: boolean
  requirements: {
    ownPackages: DubaiTourRequirementStat
    directTeam: DubaiTourDirectTeamRequirement
  }
  directTeamCount: number
}

export interface DubaiTourGenerationBusinessResponse {
  success: boolean
  totalGenerationBusiness: number
  downlineCount: number
  promoWindow: {
    start: string
    end: string
  }
}
export interface AwardTierStatus {
  id: string
  target: number
  reward: number
  totalSlots: number
  filledSlots: number
  remainingSlots: number
  targetReached: boolean
  reachedAt: string | null
  isAwarded: boolean
  position: number | null
}

export interface AwardProgramResponse {
  success: boolean
  status: 'upcoming' | 'live' | 'closed'
  directBusiness: number
  contributingDirects: number
  totalDirects: number
  awardedTier: { id: string; target: number; reward: number; position: number | null } | null
  nextTier: { id: string; target: number; reward: number; remainingBusiness: number } | null
  tiers: AwardTierStatus[]
  totals: {
    awardPool: number
    qualifiedMembers: number
    filledSlots: number
  }
  window: {
    start: string
    end: string
    timezone: string
  }
  computedAt: string
}
