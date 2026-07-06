import { useState } from 'react'
import { Layout, type Tab } from './components/Layout'
import { CalculatorView } from './components/calculator/CalculatorView'
import { LexiconView, type LexiconFilter } from './components/lexicon/LexiconView'
import { ClustersView } from './components/clusters/ClustersView'
import { CompareView } from './components/compare/CompareView'
import { QuranView } from './components/quran/QuranView'
import { HelpModal } from './components/help/HelpModal'
import { LexiconProvider } from './store/lexicon'

export default function App() {
  const [tab, setTab] = useState<Tab>('calculator')
  const [clusterFilter, setClusterFilter] = useState<LexiconFilter | null>(null)
  const [helpOpen, setHelpOpen] = useState(false)

  return (
    <LexiconProvider>
      <Layout
        tab={tab}
        onTab={(t) => {
          setTab(t)
          if (t !== 'lexicon') setClusterFilter(null)
        }}
        onHelp={() => setHelpOpen(true)}
      >
        {tab === 'calculator' && <CalculatorView />}
        {tab === 'lexicon' && (
          <LexiconView filter={clusterFilter} onClearFilter={() => setClusterFilter(null)} />
        )}
        {tab === 'clusters' && (
          <ClustersView
            onSelectCluster={(filter) => {
              setClusterFilter(filter)
              setTab('lexicon')
            }}
          />
        )}
        {tab === 'compare' && <CompareView />}
        {tab === 'quran' && <QuranView />}
      </Layout>
      {helpOpen && <HelpModal onClose={() => setHelpOpen(false)} />}
    </LexiconProvider>
  )
}
