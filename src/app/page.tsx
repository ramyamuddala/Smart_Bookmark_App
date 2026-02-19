'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import {
  Plus,
  Trash2,
  ExternalLink,
  Bookmark,
  LogOut,
  Search,
  Globe,
  Loader2,
  Moon,
  Sun,
  ChevronDown,
  ChevronRight
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

export default function Home() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [bookmarks, setBookmarks] = useState<any[]>([])
  const [title, setTitle] = useState('')
  const [url, setUrl] = useState('')
  const [tagsInput, setTagsInput] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [isAdding, setIsAdding] = useState(false)
  const [dark, setDark] = useState(false)
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({})

  // ================= AUTH LOAD =================
  useEffect(() => {
    const loadUser = async () => {
      const { data } = await supabase.auth.getUser()
      setUser(data.user)
      if (data.user) fetchBookmarks(data.user.id)
      setLoading(false)
    }
    loadUser()
  }, [])

  // ================= REALTIME =================
  useEffect(() => {
    if (!user) return

    const channel = supabase
      .channel('realtime_bookmarks')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'bookmarks' },
        () => fetchBookmarks(user.id)
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [user])

  const fetchBookmarks = async (userId: string) => {
    const { data } = await supabase
      .from('bookmarks')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    setBookmarks(data || [])
  }

  const signInWithGoogle = async () => {
    await supabase.auth.signInWithOAuth({ provider: 'google' })
  }

  const logout = async () => {
    await supabase.auth.signOut()
    setUser(null)
  }

  // ================= ADD =================
  const addBookmark = async (e: any) => {
    e.preventDefault()
    if (!title || !url || !user) return

    let formattedUrl = url
    if (!/^https?:\/\//i.test(url)) {
      formattedUrl = 'https://' + url
    }

    const tagsArray =
      tagsInput.trim() === ''
        ? []
        : tagsInput
            .split(',')
            .map(tag => tag.trim())
            .filter(tag => tag !== '')

    setIsAdding(true)

    await supabase.from('bookmarks').insert([
      {
        title,
        url: formattedUrl,
        user_id: user.id,
        tags: tagsArray
      },
    ])

    setTitle('')
    setUrl('')
    setTagsInput('')
    setIsAdding(false)
  }

  const deleteBookmark = async (id: string) => {
    await supabase.from('bookmarks').delete().eq('id', id)
  }

  // ================= SEARCH =================
  const filteredBookmarks = bookmarks.filter(
    (b) =>
      b.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.url.toLowerCase().includes(searchTerm.toLowerCase())
  )

  // ================= GROUP BY TAG =================
  const groupedByTag: Record<string, any[]> = {}

  filteredBookmarks.forEach((bookmark) => {
    if (Array.isArray(bookmark.tags) && bookmark.tags.length > 0) {
      bookmark.tags.forEach((tag: string) => {
        const cleanTag = tag.trim()
        if (!cleanTag) return
        if (!groupedByTag[cleanTag]) groupedByTag[cleanTag] = []
        groupedByTag[cleanTag].push(bookmark)
      })
    } else {
      if (!groupedByTag['Untagged']) groupedByTag['Untagged'] = []
      groupedByTag['Untagged'].push(bookmark)
    }
  })

  const totalBookmarks = bookmarks.length
  const uniqueDomains = [
    ...new Set(bookmarks.map(b => new URL(b.url).hostname))
  ].length

  const taggedCount = bookmarks.filter(
    (b) =>
      Array.isArray(b.tags) &&
      b.tags.some((tag: any) => tag?.trim())
  ).length

  const toggleGroup = (tag: string) => {
    setOpenGroups((prev) => ({
      ...prev,
      [tag]: !prev[tag]
    }))
  }

  // ================= LOADING =================
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    )
  }

  // ================= LOGIN SCREEN =================
  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50 p-4">
        <div className="bg-white p-8 rounded-2xl shadow-xl text-center w-full max-w-md">
          <Bookmark className="w-10 h-10 text-blue-600 mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-6">Smart Bookmarks</h1>
          <button
            onClick={signInWithGoogle}
            className="w-full border py-3 rounded-xl font-semibold 
            hover:scale-105 hover:shadow-lg active:scale-95 
            transition-all duration-300"
          >
            Sign in with Google
          </button>
        </div>
      </div>
    )
  }

  // ================= MAIN UI =================
  return (
    <div className={`min-h-screen transition-colors ${
      dark ? 'bg-slate-900 text-white' : 'bg-slate-50 text-black'
    }`}>

      {/* NAVBAR */}
      <nav className={`flex justify-between items-center px-6 py-4 border-b ${
        dark ? 'bg-slate-800 border-slate-700' : 'bg-white'
      }`}>
        <div className="flex items-center gap-2">
          <Bookmark className="text-blue-600" />
          <span className="font-bold text-lg">SmartMarks</span>
        </div>

        <div className="flex items-center gap-4">
          <button onClick={() => setDark(!dark)}>
            {dark ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <button onClick={logout}>
            <LogOut size={20} />
          </button>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-4 py-8">

        {/* STATS */}
        <section className="mb-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard dark={dark} label="Total Bookmarks" value={totalBookmarks} />
          <StatCard dark={dark} label="Unique Domains" value={uniqueDomains} />
          <StatCard dark={dark} label="Tagged Items" value={taggedCount} />
        </section>

        {/* ADD FORM */}
        <section className={`rounded-2xl p-6 mb-8 shadow ${
          dark ? 'bg-slate-800' : 'bg-white'
        }`}>
          <form onSubmit={addBookmark} className="grid md:grid-cols-4 gap-4">

            <input
              placeholder="URL"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onBlur={async () => {
                if (!url) return
                const res = await fetch('/api/fetch-title', {
                  method: 'POST',
                  body: JSON.stringify({ url }),
                })
                const data = await res.json()
                if (!title) setTitle(data.title)
              }}
              className="px-4 py-3 border rounded-xl"
              required
            />

            <input
              placeholder="Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="px-4 py-3 border rounded-xl"
              required
            />

            <input
              placeholder="Tags (comma separated)"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              className="px-4 py-3 border rounded-xl"
            />

            <button
              type="submit"
              disabled={isAdding}
              className="bg-blue-600 text-white px-6 py-3 rounded-xl 
              flex items-center justify-center gap-2
              hover:bg-blue-700 hover:scale-105 hover:shadow-lg
              active:scale-95 transition-all duration-300"
            >
              {isAdding ? <Loader2 className="animate-spin" /> : <Plus size={18} />}
              Add
            </button>
          </form>
        </section>

        {/* SEARCH */}
        <div className="relative mb-6 max-w-sm">
          <Search className="absolute left-3 top-3 text-slate-400" size={16} />
          <input
            placeholder="Search bookmarks..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 w-full border rounded-full"
          />
        </div>

        {/* GROUPED LIST */}
        <div className="space-y-6">
          {Object.entries(groupedByTag).map(([tag, items]) => {
            const isOpen = openGroups[tag] ?? true

            return (
              <div key={tag}>
                <button
                  onClick={() => toggleGroup(tag)}
                  className="flex items-center gap-2 font-semibold text-lg mb-2"
                >
                  {isOpen ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                  📁 {tag} ({items.length})
                </button>

                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}
                      className="space-y-4 overflow-hidden"
                    >
                      {items.map((bookmark) => (
                        <motion.div
                          key={bookmark.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.2 }}
                          className={`rounded-xl p-4 shadow flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 ${
                            dark ? 'bg-slate-800' : 'bg-white'
                          }`}
                        >
                          <div className="flex gap-4 items-start">
                            <img
                              src={`https://www.google.com/s2/favicons?domain=${bookmark.url}`}
                              className="w-8 h-8"
                            />
                            <div>
                              <h3 className="font-bold">{bookmark.title}</h3>
                              <a
                                href={bookmark.url}
                                target="_blank"
                                className="text-sm text-blue-600"
                              >
                                {bookmark.url.replace(/^https?:\/\//, '')}
                              </a>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 shrink-0">
                            <a href={bookmark.url} target="_blank">
                              <ExternalLink size={18} />
                            </a>
                            <button onClick={() => deleteBookmark(bookmark.id)}>
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </motion.div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </div>

      </main>
    </div>
  )
}

function StatCard({ dark, label, value }: any) {
  return (
    <div className={`p-4 rounded-xl shadow ${
      dark ? 'bg-slate-800' : 'bg-white'
    }`}>
      <p className="text-sm text-slate-500">{label}</p>
      <h3 className="text-2xl font-bold">{value}</h3>
    </div>
  )
}




// 'use client'

// import { useEffect, useState } from 'react'
// import { supabase } from '@/lib/supabase'
// import {
//   Plus,
//   Trash2,
//   ExternalLink,
//   Bookmark,
//   LogOut,
//   Search,
//   Globe,
//   Loader2,
//   Moon,
//   Sun
// } from 'lucide-react'

// export default function Home() {
//   const [user, setUser] = useState<any>(null)
//   const [loading, setLoading] = useState(true)
//   const [bookmarks, setBookmarks] = useState<any[]>([])
//   const [title, setTitle] = useState('')
//   const [url, setUrl] = useState('')
//   const [tagsInput, setTagsInput] = useState('')
//   const [searchTerm, setSearchTerm] = useState('')
//   const [isAdding, setIsAdding] = useState(false)
//   const [dark, setDark] = useState(false)

//   useEffect(() => {
//     const loadUser = async () => {
//       const { data } = await supabase.auth.getUser()
//       setUser(data.user)
//       if (data.user) fetchBookmarks(data.user.id)
//       setLoading(false)
//     }
//     loadUser()
//   }, [])

//   useEffect(() => {
//     if (!user) return

//     const channel = supabase
//       .channel('realtime_bookmarks')
//       .on(
//         'postgres_changes',
//         { event: '*', schema: 'public', table: 'bookmarks' },
//         () => fetchBookmarks(user.id)
//       )
//       .subscribe()

//     return () => {
//       supabase.removeChannel(channel)
//     }
//   }, [user])

//   const signInWithGoogle = async () => {
//     await supabase.auth.signInWithOAuth({ provider: 'google' })
//   }

//   const logout = async () => {
//     await supabase.auth.signOut()
//     setUser(null)
//   }

//   const fetchBookmarks = async (userId: string) => {
//     const { data } = await supabase
//       .from('bookmarks')
//       .select('*')
//       .eq('user_id', userId)
//       .order('created_at', { ascending: false })

//     setBookmarks(data || [])
//   }

//   const addBookmark = async (e: any) => {
//     e.preventDefault()
//     if (!title || !url || !user) return

//     let formattedUrl = url
//     if (!/^https?:\/\//i.test(url)) {
//       formattedUrl = 'https://' + url
//     }

//     const tagsArray =
//       tagsInput.trim() === ''
//         ? []
//         : tagsInput
//             .split(',')
//             .map(tag => tag.trim())
//             .filter(tag => tag !== '')

//     setIsAdding(true)

//     await supabase.from('bookmarks').insert([
//       {
//         title,
//         url: formattedUrl,
//         user_id: user.id,
//         tags: tagsArray
//       },
//     ])

//     setTitle('')
//     setUrl('')
//     setTagsInput('')
//     setIsAdding(false)
//   }

//   const deleteBookmark = async (id: string) => {
//     await supabase.from('bookmarks').delete().eq('id', id)
//   }

//   const filteredBookmarks = bookmarks.filter(
//     (b) =>
//       b.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
//       b.url.toLowerCase().includes(searchTerm.toLowerCase())
//   )

//   const taggedCount = bookmarks.filter((b) => {
//   if (!Array.isArray(b.tags)) return false

//   return b.tags.some((tag: any) =>
//     typeof tag === 'string' && tag.trim() !== ''
//   )
// }).length

//   if (loading) {
//     return (
//       <div className="flex items-center justify-center min-h-screen bg-slate-50">
//         <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
//       </div>
//     )
//   }

//   if (!user) {
//     return (
//       <div className="flex items-center justify-center min-h-screen bg-slate-50 p-4">
//         <div className="bg-white p-8 rounded-2xl shadow-xl text-center w-full max-w-md">
//           <Bookmark className="w-10 h-10 text-blue-600 mx-auto mb-4" />
//           <h1 className="text-2xl font-bold mb-6">Smart Bookmarks</h1>
//           <button
//             onClick={signInWithGoogle}
//             className="bg-blue-600 text-white px-6 py-3 rounded-xl 
//             flex items-center justify-center gap-2
//             hover:bg-blue-700
//             hover:scale-105
//             hover:shadow-lg
//             active:scale-95
//             transition-all duration-300 ease-in-out">
//             Sign in with Google
//           </button>
//         </div>
//       </div>
//     )
//   }

//   return (
//     <div className={`min-h-screen transition-colors ${
//       dark ? 'bg-slate-900 text-white' : 'bg-slate-50 text-black'
//     }`}>
      
//       <nav className={`flex justify-between items-center px-6 py-4 border-b ${
//         dark ? 'bg-slate-800 border-slate-700' : 'bg-white'
//       }`}>
//         <div className="flex items-center gap-2">
//           <Bookmark className="text-blue-600" />
//           <span className="font-bold text-lg">SmartMarks</span>
//         </div>

//         <div className="flex items-center gap-4">
//           <button
//             onClick={() => setDark(!dark)}
//             className="hover:scale-110 transition-transform duration-200"
//           >
//             {dark ? <Sun size={20} /> : <Moon size={20} />}
//           </button>

//           <button
//             onClick={logout}
//             className="hover:scale-110 transition-transform duration-200"
//           >
//             <LogOut size={20} />
//           </button>
//         </div>
//       </nav>

//       <main className="max-w-5xl mx-auto px-4 py-8">

//         {/* STATS */}
//         <section className="mb-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
//           <div className={`p-4 rounded-xl shadow ${dark ? 'bg-slate-800' : 'bg-white'}`}>
//             <p className="text-sm text-slate-500">Total Bookmarks</p>
//             <h3 className="text-2xl font-bold">{bookmarks.length}</h3>
//           </div>

//           <div className={`p-4 rounded-xl shadow ${dark ? 'bg-slate-800' : 'bg-white'}`}>
//             <p className="text-sm text-slate-500">Unique Domains</p>
//             <h3 className="text-2xl font-bold">
//               {[...new Set(bookmarks.map(b => new URL(b.url).hostname))].length}
//             </h3>
//           </div>

//           <div className={`p-4 rounded-xl shadow ${dark ? 'bg-slate-800' : 'bg-white'}`}>
//             <p className="text-sm text-slate-500">Tagged Items</p>
//             <h3 className="text-2xl font-bold">{taggedCount}</h3>
//           </div>
//         </section>
//         {/* ADD FORM */}
//         <section className={`rounded-2xl p-6 mb-8 shadow ${dark ? 'bg-slate-800' : 'bg-white'}`}>
//           <form onSubmit={addBookmark} className="grid md:grid-cols-4 gap-4">
//               <input
//               placeholder="URL"
//               value={url}
//               onChange={(e) => setUrl(e.target.value)}
//               onBlur={async () => {
//                 if (!url) return
//                 const res = await fetch('/api/fetch-title', {
//                   method: 'POST',
//                   body: JSON.stringify({ url }),
//                 })
//                 const data = await res.json()
//                 if (!title) setTitle(data.title)
//               }}
//               className="px-4 py-3 border rounded-xl"
//               required
//             />
//             <input
//               placeholder="Title"
//               value={title}
//               onChange={(e) => setTitle(e.target.value)}
//               className="px-4 py-3 border rounded-xl"
//               required
//             />
//             <input
//               placeholder="Tags (comma separated)"
//               value={tagsInput}
//               onChange={(e) => setTagsInput(e.target.value)}
//               className="px-4 py-3 border rounded-xl"
//             />
//             <button
//               type="submit"
//               disabled={isAdding}
//               className="bg-blue-600 text-white px-6 py-3 rounded-xl flex items-center justify-center gap-2"
//             >
//               {isAdding ? <Loader2 className="animate-spin" /> : <Plus size={18} />}
//               Add
//             </button>
//           </form>
//         </section>

//         {/* SEARCH */}
//         <div className="relative mb-6 max-w-sm">
//           <Search className="absolute left-3 top-3 text-slate-400" size={16} />
//           <input
//             placeholder="Search bookmarks..."
//             value={searchTerm}
//             onChange={(e) => setSearchTerm(e.target.value)}
//             className="pl-10 pr-4 py-2 w-full border rounded-full"
//           />
//         </div>

//         {/* LIST */}
//         {filteredBookmarks.length === 0 ? (
//           <div className="text-center py-10">
//             <Globe size={40} className="mx-auto text-slate-400 mb-4" />
//             <p>No bookmarks found</p>
//           </div>
//         ) : (
//           <div className="space-y-4">
//             {filteredBookmarks.map((bookmark) => (
//               <div
//                 key={bookmark.id}
//                 className={`rounded-xl p-4 shadow flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 ${
//                   dark ? 'bg-slate-800' : 'bg-white'
//                 }`}
//               >
//                 <div className="flex gap-4 items-start">
//                   <img
//                     src={`https://www.google.com/s2/favicons?domain=${bookmark.url}`}
//                     className="w-8 h-8"
//                   />
//                   <div>
//                     <h3 className="font-bold">{bookmark.title}</h3>
//                     <a
//                       href={bookmark.url}
//                       target="_blank"
//                       className="text-sm text-blue-600"
//                     >
//                       {bookmark.url.replace(/^https?:\/\//, '')}
//                     </a>

//                     <div className="flex gap-2 mt-2 flex-wrap">
//                       {Array.isArray(bookmark.tags) &&
//                         bookmark.tags.map((tag: string, index: number) => (
//                           <span
//                             key={index}
//                             className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded-full"
//                           >
//                             {tag}
//                           </span>
//                         ))}
//                     </div>
//                   </div>
//                 </div>

//                 <div className="flex items-center gap-3 shrink-0">
//                   <a href={bookmark.url} target="_blank">
//                     <ExternalLink size={18} />
//                   </a>
//                   <button onClick={() => deleteBookmark(bookmark.id)}>
//                     <Trash2 size={18} />
//                   </button>
//                 </div>
//               </div>
//             ))}
//           </div>
//         )}
//       </main>
//     </div>
//   )
// }
