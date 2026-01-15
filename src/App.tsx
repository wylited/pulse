import { useState, useEffect } from "react";
import { ApiClient } from "./api";
import { Account, Transaction, VerifyResult, Posting } from "./types";
import { Card, CardHeader, CardTitle, CardContent } from "./components/ui/card";
import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "./components/ui/dialog";
import { Badge } from "./components/ui/badge";
import { Separator } from "./components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./components/ui/table";
import { Label } from "./components/ui/label";
import { Textarea } from "./components/ui/textarea";
import { LayoutDashboard, Receipt, CheckCircle, AlertCircle, RefreshCw, Plus, Trash2, Wallet, Settings, Search } from "lucide-react";

type View = 'accounts' | 'transactions' | 'settings';

function App() {
  const [endpoint, setEndpoint] = useState<string>("");
  const [api, setApi] = useState<ApiClient | null>(null);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [verifyResult, setVerifyResult] = useState<VerifyResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<View>('accounts');
  const [setupUrl, setSetupUrl] = useState("https://warden-arch.story-tiaki.ts.net");

  useEffect(() => {
    if (api) {
      refreshData();
    }
  }, [api]);

  const refreshData = async () => {
    if (!api) return;
    setLoading(true);
    setError(null);
    try {
      const [accs, txs, ver] = await Promise.all([
        api.getAccounts(),
        api.getTransactions(),
        api.verify(),
      ]);
      setAccounts(accs);
      setTransactions(txs);
      setVerifyResult(ver);
    } catch (err) {
      console.error("API Error Details:", err);
      setError(err instanceof Error ? err.toString() : "Failed to fetch data: " + String(err));
    } finally {
      setLoading(false);
    }
  };

  const handleConnect = () => {
    try {
      const client = new ApiClient(setupUrl);
      setEndpoint(setupUrl);
      setApi(client);
    } catch (e) {
      setError("Invalid URL");
    }
  };

  if (!api) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-gray-50 p-4">
        <Card className="w-full max-w-md shadow-xl border-t-4 border-t-green-600">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-center text-green-800">Beancounters</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label>Ledger Endpoint</Label>
              <div className="flex gap-2">
                <Input 
                  value={setupUrl} 
                  onChange={(e) => setSetupUrl(e.target.value)} 
                  placeholder="https://api.example.com"
                  className="font-mono text-sm"
                />
              </div>
              <p className="text-xs text-gray-500">Enter the URL of your Beancount API.</p>
            </div>
            <Button onClick={handleConnect} className="w-full bg-green-600 hover:bg-green-700 text-white font-medium h-10">
              Connect to Ledger
            </Button>
            {error && (
              <div className="bg-red-50 text-red-600 p-3 rounded-md text-sm flex items-center gap-2">
                <AlertCircle className="h-4 w-4" />
                {error}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full bg-gray-50 text-gray-900 font-sans overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r flex flex-col flex-shrink-0">
        <div className="p-6 border-b">
          <h1 className="text-xl font-bold text-green-700 flex items-center gap-2">
            <Wallet className="h-6 w-6" />
            Beancounters
          </h1>
        </div>
        
        <nav className="flex-1 p-4 space-y-1">
          <SidebarItem 
            active={view === 'accounts'} 
            onClick={() => setView('accounts')} 
            icon={<LayoutDashboard size={20} />} 
            label="Accounts" 
          />
          <SidebarItem 
            active={view === 'transactions'} 
            onClick={() => setView('transactions')} 
            icon={<Receipt size={20} />} 
            label="Transactions" 
          />
          <SidebarItem 
             active={view === 'settings'}
             onClick={() => setView('settings')}
             icon={<Settings size={20} />}
             label="Settings"
          />
        </nav>

        <div className="p-4 border-t bg-gray-50/50">
          <div className="space-y-3">
             <div className="flex items-center justify-between">
               <span className="text-xs font-semibold uppercase text-gray-500">Status</span>
               <Button variant="ghost" size="icon" className="h-6 w-6" onClick={refreshData} disabled={loading}>
                 <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
               </Button>
             </div>
             
             {verifyResult ? (
                verifyResult.errors.length === 0 && verifyResult.warnings.length === 0 ? (
                  <div className="flex items-center gap-2 text-green-700 bg-green-100 p-2 rounded text-sm">
                    <CheckCircle className="h-4 w-4" />
                    <span className="font-medium">Verified</span>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {verifyResult.errors.length > 0 && (
                      <div className="flex items-center gap-2 text-red-700 bg-red-100 p-2 rounded text-sm">
                        <AlertCircle className="h-4 w-4" />
                        <span className="font-medium">{verifyResult.errors.length} Errors</span>
                      </div>
                    )}
                    {verifyResult.warnings.length > 0 && (
                      <div className="flex items-center gap-2 text-yellow-700 bg-yellow-100 p-2 rounded text-sm">
                        <AlertCircle className="h-4 w-4" />
                        <span className="font-medium">{verifyResult.warnings.length} Warnings</span>
                      </div>
                    )}
                  </div>
                )
             ) : (
               <div className="text-sm text-gray-500 italic">Unknown status</div>
             )}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        <header className="h-16 border-b bg-white flex items-center justify-between px-6 flex-shrink-0">
          <h2 className="text-lg font-semibold capitalize text-gray-800">{view}</h2>
          <div className="flex items-center gap-4">
             {view === 'transactions' && (
                <div className="text-sm text-gray-500">
                  {transactions.length} entries
                </div>
             )}
          </div>
        </header>

        <div className="flex-1 overflow-auto p-6 relative">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6 flex items-center justify-between">
              <span className="flex items-center gap-2"><AlertCircle className="h-4 w-4"/> {error}</span>
              <Button variant="ghost" size="sm" onClick={() => setError(null)}>Dismiss</Button>
            </div>
          )}

          {view === 'accounts' && (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {accounts.map((account) => (
                <AccountCard key={account.name} account={account} />
              ))}
            </div>
          )}

          {view === 'transactions' && (
             <TransactionsView 
               transactions={transactions} 
               onDelete={async (id) => {
                 if(!id) return;
                 if(confirm("Are you sure you want to delete this transaction?")) {
                   await api.deleteTransaction(id);
                   refreshData();
                 }
               }} 
             />
          )}

          {view === 'settings' && (
            <Card>
              <CardHeader>
                <CardTitle>Configuration</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-2">
                  <Label>Connected Endpoint</Label>
                  <Input value={endpoint} disabled className="bg-gray-100" />
                </div>
                <Button variant="outline" onClick={() => setApi(null)}>Disconnect</Button>
              </CardContent>
            </Card>
          )}

          {/* Verification Details Overlay if errors exist */}
          {verifyResult && (verifyResult.errors.length > 0 || verifyResult.warnings.length > 0) && (
            <div className="mt-8">
              <h3 className="text-lg font-semibold mb-4">Verification Issues</h3>
              <div className="space-y-4">
                {verifyResult.errors.map((e, i) => (
                  <Card key={`e-${i}`} className="border-red-200 bg-red-50">
                    <CardContent className="p-4 flex gap-3 text-red-800">
                      <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
                      <span className="font-mono text-sm">{e}</span>
                    </CardContent>
                  </Card>
                ))}
                {verifyResult.warnings.map((w, i) => (
                  <Card key={`w-${i}`} className="border-yellow-200 bg-yellow-50">
                     <CardContent className="p-4 flex gap-3 text-yellow-800">
                      <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
                      <span className="font-mono text-sm">{w}</span>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* FAB for Adding Transaction */}
        <div className="absolute bottom-8 right-8">
          <AddTransactionDialog api={api} onSuccess={refreshData} />
        </div>
      </main>
    </div>
  );
}

function SidebarItem({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-md text-sm font-medium transition-colors ${
        active 
          ? 'bg-green-50 text-green-700 border border-green-100' 
          : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function AccountCard({ account }: { account: Account }) {
  // Determine if it's an asset, liability, etc based on name for styling (optional)
  const isAsset = account.name.startsWith("Assets");
  const isLiability = account.name.startsWith("Liabilities");
  
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Card className={`cursor-pointer transition-all hover:-translate-y-1 hover:shadow-lg group border-t-4 ${isAsset ? 'border-t-green-500' : isLiability ? 'border-t-red-500' : 'border-t-gray-500'}`}>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-medium break-all text-gray-800 group-hover:text-green-700 transition-colors">
              {account.name}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {account.currencies.map(c => (
                <Badge key={c} variant="secondary" className="font-mono text-xs bg-gray-100 text-gray-600 border-gray-200">
                  {c}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-xl text-green-800">{account.name}</DialogTitle>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-6 py-4">
          <div className="space-y-1">
            <Label className="text-gray-500 text-xs uppercase tracking-wider">Open Date</Label>
            <div className="font-mono">{account.open_date}</div>
          </div>
          <div className="space-y-1">
            <Label className="text-gray-500 text-xs uppercase tracking-wider">Close Date</Label>
            <div className="font-mono text-gray-600">{account.close_date || "—"}</div>
          </div>
          <div className="col-span-2 space-y-2">
            <Label className="text-gray-500 text-xs uppercase tracking-wider">Currencies</Label>
            <div className="flex gap-2">
              {account.currencies.map(c => (
                <Badge key={c} className="text-sm px-3 py-1">{c}</Badge>
              ))}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function TransactionsView({ transactions, onDelete }: { transactions: Transaction[], onDelete: (id: string | null) => void }) {
  const [filter, setFilter] = useState("");
  
  const filtered = transactions.filter(t => 
    t.payee?.toLowerCase().includes(filter.toLowerCase()) || 
    t.narration?.toLowerCase().includes(filter.toLowerCase()) ||
    t.postings.some(p => p.account.toLowerCase().includes(filter.toLowerCase()))
  );

  return (
    <div className="space-y-4 h-full flex flex-col">
      <div className="flex gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
          <Input 
            placeholder="Search transactions..." 
            className="pl-9" 
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
        </div>
      </div>
      
      <div className="border rounded-md bg-white shadow-sm flex-1 overflow-auto">
        <Table>
          <TableHeader className="sticky top-0 bg-gray-50 z-10">
            <TableRow>
              <TableHead className="w-[120px]">Date</TableHead>
              <TableHead>Payee / Description</TableHead>
              <TableHead>Postings</TableHead>
              <TableHead className="w-[80px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="h-24 text-center text-gray-500">
                  No transactions found
                </TableCell>
              </TableRow>
            ) : filtered.map((tx, i) => (
              <TableRow key={tx.id || i} className="group hover:bg-gray-50">
                <TableCell className="font-mono text-sm text-gray-600 align-top py-3">{tx.date}</TableCell>
                <TableCell className="align-top py-3">
                  <div className="font-semibold text-gray-900">{tx.payee}</div>
                  <div className="text-sm text-gray-500">{tx.narration}</div>
                  {tx.tags.length > 0 && (
                     <div className="flex gap-1 mt-1">
                       {tx.tags.map(t => <span key={t} className="text-xs text-blue-600 bg-blue-50 px-1.5 rounded">#{t}</span>)}
                     </div>
                  )}
                </TableCell>
                <TableCell className="py-3">
                  <div className="space-y-1">
                    {tx.postings.map((p, j) => {
                      const isNegative = p.amount.startsWith('-');
                      return (
                        <div key={j} className="text-sm flex justify-between gap-6 border-b border-gray-100 last:border-0 pb-1 last:pb-0">
                          <span className="text-gray-600 truncate max-w-[250px]" title={p.account}>{p.account}</span>
                          <span className={`font-mono ${isNegative ? 'text-red-600' : 'text-green-700'}`}>
                            {p.amount} <span className="text-gray-400 text-xs">{p.currency}</span>
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </TableCell>
                <TableCell className="align-top py-3 text-right">
                  <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <TransactionDetailsDialog transaction={tx} />
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 text-red-500 hover:bg-red-50 hover:text-red-700"
                      onClick={() => onDelete(tx.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function TransactionDetailsDialog({ transaction }: { transaction: Transaction }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-500 hover:text-gray-900">
          <Receipt className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Transaction Details</DialogTitle>
        </DialogHeader>
        <div className="grid gap-6 py-4">
          <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg">
            <div>
              <Label className="text-xs text-gray-500 uppercase">Date</Label>
              <div className="font-mono">{transaction.date}</div>
            </div>
            <div>
              <Label className="text-xs text-gray-500 uppercase">Status</Label>
              <div className="font-mono">{transaction.flag === '*' ? 'Cleared (*)' : transaction.flag}</div>
            </div>
            <div>
              <Label className="text-xs text-gray-500 uppercase">Payee</Label>
              <div className="font-medium">{transaction.payee || "—"}</div>
            </div>
            <div>
              <Label className="text-xs text-gray-500 uppercase">Narration</Label>
              <div>{transaction.narration || "—"}</div>
            </div>
          </div>
          
          {transaction.tags.length > 0 && (
            <div>
              <Label className="text-xs text-gray-500 uppercase mb-2 block">Tags</Label>
              <div className="flex gap-2">
                {transaction.tags.map(t => <Badge key={t} variant="outline">#{t}</Badge>)}
              </div>
            </div>
          )}
          
          <div>
            <Label className="text-xs text-gray-500 uppercase mb-3 block">Postings</Label>
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableBody>
                  {transaction.postings.map((p, i) => (
                    <TableRow key={i}>
                      <TableCell className="font-medium text-gray-700">{p.account}</TableCell>
                      <TableCell className="text-right font-mono">
                        {p.amount} {p.currency}
                        {p.cost && <div className="text-xs text-gray-500">Cost: {p.cost}</div>}
                        {p.price && <div className="text-xs text-gray-500">Price: {p.price}</div>}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function AddTransactionDialog({ api, onSuccess }: { api: ApiClient, onSuccess: () => void }) {
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [payee, setPayee] = useState("");
  const [narration, setNarration] = useState("");
  const [postings, setPostings] = useState<Posting[]>([
    { account: "", amount: "", currency: "USD", cost: null, price: null },
    { account: "", amount: "", currency: "USD", cost: null, price: null }
  ]);

  const handleSubmit = async () => {
    try {
      // Filter out empty postings
      const validPostings = postings.filter(p => p.account && p.amount);
      if (validPostings.length < 2) {
        alert("Need at least 2 valid postings");
        return;
      }
      
      const tx: Transaction = {
        id: null,
        date,
        flag: "*",
        payee: payee || null,
        narration: narration || null,
        tags: [],
        postings: validPostings
      };

      await api.createTransaction(tx);
      setOpen(false);
      // Reset form
      setPayee("");
      setNarration("");
      setPostings([
        { account: "", amount: "", currency: "USD", cost: null, price: null },
        { account: "", amount: "", currency: "USD", cost: null, price: null }
      ]);
      onSuccess();
    } catch (e) {
      alert("Failed to create transaction");
    }
  };

  const updatePosting = (index: number, field: keyof Posting, value: string) => {
    const newPostings = [...postings];
    newPostings[index] = { ...newPostings[index], [field]: value };
    setPostings(newPostings);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="lg" className="rounded-full h-14 w-14 shadow-lg bg-green-600 hover:bg-green-700 p-0 flex items-center justify-center">
          <Plus className="h-8 w-8 text-white" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>New Transaction</DialogTitle>
        </DialogHeader>
        <div className="space-y-6 py-4">
          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label>Date</Label>
              <Input type="date" value={date} onChange={e => setDate(e.target.value)} />
            </div>
            <div className="col-span-2">
              <Label>Payee</Label>
              <Input value={payee} onChange={e => setPayee(e.target.value)} placeholder="Payee" />
            </div>
          </div>
          <div>
            <Label>Narration</Label>
            <Textarea value={narration} onChange={e => setNarration(e.target.value)} placeholder="Description" />
          </div>
          
          <Separator />
          
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <Label className="text-base font-semibold">Postings</Label>
              <Button 
                type="button" 
                variant="outline" 
                size="sm"
                onClick={() => setPostings([...postings, { account: "", amount: "", currency: "USD", cost: null, price: null }])}
              >
                + Add Line
              </Button>
            </div>
            {postings.map((p, i) => (
              <div key={i} className="flex gap-2 items-start bg-gray-50 p-2 rounded-md">
                <div className="flex-1">
                  <Input 
                    placeholder="Account (e.g. Assets:Cash)" 
                    value={p.account}
                    onChange={e => updatePosting(i, 'account', e.target.value)}
                    className="mb-1"
                  />
                </div>
                <div className="w-32">
                  <Input 
                    placeholder="Amount" 
                    value={p.amount}
                    onChange={e => updatePosting(i, 'amount', e.target.value)}
                  />
                </div>
                <div className="w-24">
                  <Input 
                    placeholder="Curr" 
                    value={p.currency}
                    onChange={e => updatePosting(i, 'currency', e.target.value)}
                  />
                </div>
                {postings.length > 2 && (
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="text-red-500 hover:bg-red-100"
                    onClick={() => setPostings(postings.filter((_, idx) => idx !== i))}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            ))}
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button className="bg-green-600 hover:bg-green-700 text-white" onClick={handleSubmit}>Save Transaction</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default App;
