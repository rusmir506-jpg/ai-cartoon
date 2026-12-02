import React from 'react';
import {BigQuestion, BillionReveal, PortraitIntro} from './Ch1';
import {MapChildhood, Perestroika, SovietYouth, Toys, TradeNineties} from './Ch2';
import {BerezovskyClaim, CourtVerdict, GazpromHeadlines, LoansForShares, OilGrowth, SibneftMap} from './Ch3';
import {Evraz, ForbesChart, Luxury, TeaseFootball} from './Ch4';
import {ChelseaDeal, Mourinho, Munich2012, Porto2021, StamfordBridge, TransferSpree, TrophyCabinet} from './Ch5';
import {BoehlyDeal, ClubFrozen, FrozenAccount, Invasion, SaleStatement, SanctionsMarch} from './Ch6';
import {CourtsWeb, DeadlineMarch2026, GovJune2025, LicenceDec2025, October2026, StatusNow, TwoPositions, WhyFrozen} from './Ch7';
import {FinalQuestion, RecapJourney, ReturnAccount, WealthNow} from './Ch8';

/** Scene key (script.json → segments[].scene) → component. */
export const SCENES: Record<string, React.FC> = {
  billionReveal: BillionReveal,
  portraitIntro: PortraitIntro,
  bigQuestion: BigQuestion,
  mapChildhood: MapChildhood,
  sovietYouth: SovietYouth,
  perestroika: Perestroika,
  toys: Toys,
  tradeNineties: TradeNineties,
  sibneftMap: SibneftMap,
  loansForShares: LoansForShares,
  oilGrowth: OilGrowth,
  berezovskyClaim: BerezovskyClaim,
  courtVerdict: CourtVerdict,
  gazpromHeadlines: GazpromHeadlines,
  forbesChart: ForbesChart,
  evraz: Evraz,
  luxury: Luxury,
  teaseFootball: TeaseFootball,
  chelseaDeal: ChelseaDeal,
  stamfordBridge: StamfordBridge,
  transferSpree: TransferSpree,
  mourinho: Mourinho,
  trophyCabinet: TrophyCabinet,
  munich2012: Munich2012,
  porto2021: Porto2021,
  invasion: Invasion,
  saleStatement: SaleStatement,
  sanctionsMarch: SanctionsMarch,
  clubFrozen: ClubFrozen,
  boehlyDeal: BoehlyDeal,
  frozenAccount: FrozenAccount,
  whyFrozen: WhyFrozen,
  twoPositions: TwoPositions,
  govJune2025: GovJune2025,
  licenceDec2025: LicenceDec2025,
  deadlineMarch2026: DeadlineMarch2026,
  courtsWeb: CourtsWeb,
  october2026: October2026,
  statusNow: StatusNow,
  recapJourney: RecapJourney,
  wealthNow: WealthNow,
  returnAccount: ReturnAccount,
  finalQuestion: FinalQuestion,
};
