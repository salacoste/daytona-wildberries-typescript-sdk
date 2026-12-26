/**
 * Test script: Get campaign statistics for campaign 27111737
 * Run: npx ts-node examples/test_campaign_stats.ts
 */

import { WildberriesSDK } from '../src/index';
import * as dotenv from 'dotenv';

dotenv.config();

const CAMPAIGN_ID = 27111737;

async function main() {
  const apiKey = process.env.WB_API_KEY;
  if (!apiKey) {
    console.error('❌ WB_API_KEY not found in environment');
    process.exit(1);
  }

  const sdk = new WildberriesSDK({ apiKey });

  console.log(`\n🎯 Testing stats for campaign: ${CAMPAIGN_ID}\n`);
  console.log('='.repeat(60));

  // Calculate date ranges
  const today = new Date();
  const lastWeek = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
  const lastMonth = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);

  const formatDate = (d: Date) => d.toISOString().split('T')[0];

  try {
    // 1. Get campaign info first
    console.log('\n📋 1. Campaign Info:');
    console.log('-'.repeat(40));
    try {
      const info = await sdk.promotion.getAdvAdvert({ id: CAMPAIGN_ID });
      console.log(`   Name: ${info.name || 'N/A'}`);
      console.log(`   Type: ${info.type}`);
      console.log(`   Status: ${info.status}`);
      console.log(`   Brand: ${info.brand || 'N/A'}`);
      console.log(`   Created: ${info.createTime || 'N/A'}`);
    } catch (e: any) {
      console.log(`   ⚠️ Could not fetch info: ${e.message}`);
    }

    // 2. Get full stats for last 7 days
    console.log('\n📊 2. Full Stats (Last 7 days):');
    console.log('-'.repeat(40));
    try {
      // SDK 9.0.0 removed getAdvFullstats() (WB disables it on 2027-02-08) — use the
      // v4 endpoint: up to 50 campaign IDs, period of at most 31 days.
      const fullStats = await sdk.promotion.getAdvV4Fullstats({
        advertIds: [CAMPAIGN_ID],
        beginDate: formatDate(lastWeek),
        endDate: formatDate(today),
      });
      console.log('   Response:', JSON.stringify(fullStats, null, 2).substring(0, 1000));
    } catch (e: any) {
      console.log(`   ⚠️ Error: ${e.message}`);
    }

    // 3. Daily stats breakdown (last 7 days)
    // NOTE: per-keyword stats (getStatsKeywords) were removed in v4.0.0 — the
    // WB v0/v1 keyword-stats endpoint was disabled 2026-02-02. Use
    // getAdvV4Fullstats() for the per-day campaign breakdown, and
    // getSearchClusterStats() for per-search-cluster statistics (section 4).
    console.log('\n🔑 3. Daily Stats Breakdown (Last 7 days):');
    console.log('-'.repeat(40));
    try {
      const sevenDaysAgo = new Date(today.getTime() - 6 * 24 * 60 * 60 * 1000);
      const { rows } = await sdk.promotion.getAdvV4Fullstats({
        advertIds: [CAMPAIGN_ID],
        beginDate: formatDate(sevenDaysAgo),
        endDate: formatDate(today),
      });

      // v4 rows are flat (campaign × product × date × placement × conversion
      // type), so the per-day totals are summed here.
      const byDate = new Map<string, { views: number; clicks: number; sum: number }>();
      for (const row of rows) {
        const day = byDate.get(row.date) ?? { views: 0, clicks: 0, sum: 0 };
        day.views += row.views;
        day.clicks += row.clicks;
        day.sum += row.sum;
        byDate.set(row.date, day);
      }

      if (byDate.size > 0) {
        const currency = rows[0]?.currency ?? '';
        [...byDate.entries()]
          .sort(([a], [b]) => a.localeCompare(b))
          .forEach(([date, day]) => {
            console.log(`\n   📅 ${date}:`);
            console.log(
              `      views=${day.views}, clicks=${day.clicks}, spend=${day.sum.toFixed(2)} ${currency}`
            );
          });
      } else {
        console.log('   No daily stats available');
      }
    } catch (e: any) {
      console.log(`   ⚠️ Error: ${e.message}`);
      if (e.response?.data) {
        console.log(`   Response: ${JSON.stringify(e.response.data)}`);
      }
    }

    // 4. Per-phrase stat words
    // NOTE: getStatWords() was removed in v3.0.0. Its successor is
    // getSearchClusterStats({ from, to, items: [{ advert_id, nm_id }] }) —
    // statistics per search cluster, see promotion-search-clusters.ts. For
    // aggregate campaign stats, use getAdvV4Fullstats() (sections 2 and 3).
    console.log('\n📝 4. Per-Phrase Stat Words:');
    console.log('-'.repeat(40));
    console.log('   (getStatWords was removed in v3.0.0.)');
    console.log('   Use getSearchClusterStats() for per-search-cluster statistics');
    console.log('   and getAdvV4Fullstats() for aggregate campaign statistics.');

    // 5. Get campaign budget
    console.log('\n💰 5. Campaign Budget:');
    console.log('-'.repeat(40));
    try {
      // `adverts` has one slot per requested ID; a slot is `null` when the
      // campaign is not in status 4 / 9 / 11 or does not belong to this seller.
      const budgets = await sdk.promotion.postV2Budget({ advertIds: [CAMPAIGN_ID] });
      const budget = budgets.adverts[0];
      if (budget) {
        // v2 returns a single total budget (no cash/netting split)
        console.log(`   Campaign: ${budget.advertId}`);
        console.log(`   Total: ${budget.total} ${budget.currency}`);
      } else {
        console.log('   No budget returned for this campaign (null slot)');
      }
    } catch (e: any) {
      console.log(`   ⚠️ Error: ${e.message}`);
    }

    // 6. Get UPD (spending history) for last 30 days
    console.log('\n💳 6. Spending History (Last 30 days):');
    console.log('-'.repeat(40));
    try {
      const upd = await sdk.promotion.getAdvUpd({
        from: formatDate(lastMonth),
        to: formatDate(today),
      });

      // Filter for this campaign
      const campaignUpd = upd.filter((u: any) => u.advertId === CAMPAIGN_ID);

      if (campaignUpd.length > 0) {
        let totalSpent = 0;
        campaignUpd.slice(0, 10).forEach((u: any) => {
          console.log(`   ${u.updTime}: ${u.updSum}₽`);
          totalSpent += u.updSum || 0;
        });
        console.log(`\n   Total spent (shown): ${totalSpent.toFixed(2)}₽`);
      } else {
        console.log('   No spending records found for this campaign');
      }
    } catch (e: any) {
      console.log(`   ⚠️ Error: ${e.message}`);
    }

    console.log('\n' + '='.repeat(60));
    console.log('✅ Test completed!');
  } catch (error: any) {
    console.error('\n❌ Fatal error:', error.message);
    if (error.response) {
      console.error('Response:', error.response.data);
    }
  }
}

main();
