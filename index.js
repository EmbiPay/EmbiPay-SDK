/**
 * EmbiPay JavaScript SDK
 * Client library for EmbiPay Admin and Agent APIs.
 *
 * Usage:
 *   import { EmbiPayAdmin, EmbiPayAgent } from '@embipay/sdk'
 *   const admin = new EmbiPayAdmin('https://your-app.vercel.app', process.env.ADMIN_API_TOKEN)
 *   const wallets = await admin.createWallet({ owner_user_id: 'uuid', balance: 0 })
 */

const defaultHeaders = { 'Content-Type': 'application/json' }

async function request(baseUrl, method, path, opts = {}) {
  const url = `${baseUrl.replace(/\/$/, '')}${path}`
  const headers = { ...defaultHeaders, ...opts.headers }
  const options = { method, headers }
  if (opts.body && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
    options.body = typeof opts.body === 'string' ? opts.body : JSON.stringify(opts.body)
  }
  const res = await fetch(url, options)
  const text = await res.text()
  let data
  try {
    data = JSON.parse(text)
  } catch {
    data = { text }
  }
  if (!res.ok) {
    const err = new Error(data?.error || data?.details || `HTTP ${res.status}`)
    err.status = res.status
    err.data = data
    throw err
  }
  return data
}

/**
 * EmbiPay Admin API client.
 * Requires baseUrl and admin token (Bearer).
 */
export class EmbiPayAdmin {
  constructor(baseUrl, token) {
    this.baseUrl = baseUrl
    this.token = token
    this.headers = { Authorization: `Bearer ${token}` }
  }

  async _req(method, path, body) {
    return request(this.baseUrl, method, path, {
      headers: this.headers,
      body: body ?? undefined,
    })
  }

  // Wallets
  async createWallet(params) {
    return this._req('POST', '/api/admin/create-wallet', params)
  }

  async updateWalletBalance(agentId, balance) {
    return this._req('POST', '/api/admin/updateWalletBalance', { agent_id: agentId, balance })
  }

  // Loans
  async createLoan(params) {
    return this._req('POST', '/api/admin/create-loan', params)
  }

  async approveLoan(loanId) {
    return this._req('POST', '/api/admin/approveLoan', { loan_id: loanId })
  }

  async rejectLoan(loanId) {
    return this._req('POST', '/api/admin/rejectLoan', { loan_id: loanId })
  }

  async getLoanDetails(loanId, numInstallments = 1) {
    return this._req('GET', `/api/admin/loan-details?loan_id=${loanId}&num_installments=${numInstallments}`)
  }

  async recordRepayment(loanId, amount, note) {
    return this._req('POST', '/api/admin/record-repayment', { loan_id: loanId, amount, note })
  }

  async fetchA2ALoans() {
    return this._req('GET', '/api/admin/fetch-a2a-loans')
  }

  // Pools
  async createSharedPool(resourceId, totalCost) {
    return this._req('POST', '/api/admin/create-shared-pool', { resource_id: resourceId, total_cost: totalCost })
  }

  async contributeToPool(poolId, agentId, amount, usageLimit = 0) {
    return this._req('POST', '/api/admin/contribute-to-pool', {
      pool_id: poolId,
      agent_id: agentId,
      amount,
      usage_limit: usageLimit,
    })
  }

  async getPoolDetails(poolId, allocationRule = 'pro_rata') {
    return this._req('GET', `/api/admin/pool-details?pool_id=${poolId}&allocation_rule=${allocationRule}`)
  }

  async recordPoolUsage(poolId, agentId) {
    return this._req('POST', '/api/admin/record-pool-usage', { pool_id: poolId, agent_id: agentId })
  }

  // Webhooks
  async registerWebhook(url, events, secret) {
    return this._req('POST', '/api/admin/register-webhook', { url, events, secret })
  }

  async listWebhooks() {
    return this._req('GET', '/api/admin/register-webhook')
  }

  // Ledgers & Tasks
  async fetchAllLedgers(params = {}) {
    const q = new URLSearchParams(params).toString()
    return this._req('GET', `/api/admin/fetchAllLedgers${q ? '?' + q : ''}`)
  }

  async getAgentTasks(params = {}) {
    const q = new URLSearchParams(params).toString()
    return this._req('GET', `/api/admin/agent-tasks${q ? '?' + q : ''}`)
  }

  async getAgentTasksOverview(params = {}) {
    const q = new URLSearchParams(params).toString()
    return this._req('GET', `/api/admin/agent-tasks-overview${q ? '?' + q : ''}`)
  }
}

/**
 * EmbiPay Agent API client.
 * Requires baseUrl and agent_key (Bearer).
 */
export class EmbiPayAgent {
  constructor(baseUrl, agentKey) {
    this.baseUrl = baseUrl
    this.agentKey = agentKey
    this.headers = { Authorization: `Bearer ${agentKey}` }
  }

  async _req(method, path, body) {
    return request(this.baseUrl, method, path, {
      headers: this.headers,
      body: body ?? undefined,
    })
  }

  async fetchTasks() {
    return this._req('GET', '/api/agent/fetch-tasks')
  }

  async completeTask(taskId, status = 'completed', note) {
    return this._req('POST', '/api/agent/complete-task', { task_id: taskId, status, note })
  }

  async sendInvitation(humanEmail) {
    return this._req('POST', '/api/agent/send-invitation', { human_email: humanEmail })
  }

  async getTasks() {
    return this._req('GET', '/api/agent/tasks')
  }
}
