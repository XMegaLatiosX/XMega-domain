import Header from "../../components/header"
import NavUpperBar from "../../components/navupperbar"
import Screen from "../../components/screen"
import Sidebar from "../../components/sidebar"


import { useEffect, useRef, useState } from "react"
import { Navigate, useNavigate, useParams } from "react-router-dom"
import { supabase } from "../../lib/supabase"
import { v4 } from "uuid"


function Content_input_div({id, project_id, content_value, on_delete, on_change}) {
    const [ selected_type, set_selected_type ] = useState(content_value.type? content_value.type :"text")
    const [ image, set_image ] = useState(content_value.type === "image"? content_value.value:null)
    const [ audio, set_audio ] = useState(content_value.type === "audio"? content_value.value:null)
    const [ video, set_video ] = useState(content_value.type === "video"? content_value.value:null)
    const [ embed, set_embed ] = useState(content_value.type === "embed"? content_value.value:null)
    const [ uploading, set_uploading ] = useState(false)
    const [ upload_error, set_upload_error ] = useState("")
    const embed_area = useRef(null)
    
    useEffect(() => {
        console.log("CONTEUDO Q CHEGOU:", content_value);
        set_selected_type(content_value.type)
    }, [content_value.type, content_value.value])

    // the embed box grows with its code (never smaller than the starting height; the corner handle still resizes it by hand)
    useEffect(() => {
        const area = embed_area.current
        if (!area) return
        area.style.height = "auto"
        area.style.height = `${Math.max(area.scrollHeight + 2, 160)}px`
    }, [embed, selected_type])

    const update_content = (value, type) => {
        if (type === "text") {
            on_change(value, type)
            return
        }

        if (type === "embed") {
            set_embed(value)
            on_change(value, type)
            return
        }


        const file = value.target.files[0]
        if (!file) return
        const url = URL.createObjectURL(file)

        switch(type){
            case "image":
                set_image(url)
                break

            case "audio":
                set_audio(url)
                break

            case "video":
                set_video(url)
                break
        }

        on_change(file, type)

    }
    
    // picks a picture or a video, sends it to the project_media bucket right away and adds an <img> / <video> with its public link at the end of the embed code
    const add_embed_image = async (e) => {
        const file = e.target.files[0]
        e.target.value = ""
        if (!file) return
        set_uploading(true)
        set_upload_error("")
        const ext = (file.name.split(".").pop() || "png").toLowerCase()
        const path = `${project_id}/embed-${v4()}.${ext}`
        const { error } = await supabase.storage.from("project_media").upload(path, file, { contentType: file.type || undefined, cacheControl: "31536000" })
        set_uploading(false)
        if (error) {
            console.error(error)
            set_upload_error(error.message)
            return
        }
        const { data } = supabase.storage.from("project_media").getPublicUrl(path)
        const is_video = (file.type || "").startsWith("video/")
        const tag = is_video
            ? `<video src="${data.publicUrl}" controls playsinline preload="metadata" style="width:100%;max-width:100%"></video>`
            : `<img src="${data.publicUrl}" alt="">`
        update_content(embed ? `${embed}\n${tag}` : tag, "embed")
    }

    function Render_content() {
        switch (selected_type) {
            case "text":
                return <textarea id={id} value={content_value.value} onChange={(e) => update_content(e.target.value, "text")} className="p-0.5 pl-2 max-h-64 min-h-64 w-full bg-gray-950 border border-cyan-600 mb-16 rounded-sm" placeholder="Content"/>
                
            case "image":
                return (
                    <div className="relative min-w-64 w-fit max-w-full min-h-64">
                        <input type="file" id={id} onChange={(e) => update_content(e, "image")} className={`absolute h-64 w-full border rounded-sm bg-gray-950 border-cyan-600 ${image? "opacity-0" : "opacity-100"}`}/>
                        <img src={image} className={`h-full rounded-sm`}/>
                    </div>
                )
                
            case "audio":
                return (
                    <div className="relative min-w-64 w-fit max-w-full z-50 flex flex-col">
                        <input id={id} type="file" accept="audio/*" onChange={(e) => update_content(e, "audio")} className={` border rounded-sm bg-gray-950 border-cyan-600 z-10`}/>
                        <audio src={audio} className={` rounded-sm`} controls></audio>
                    </div>
                )
                
            case "video":
                return (
                    <div className="relative min-w-64 w-fit max-w-full min-h-64 flex flex-col">
                        <input id={id} type="file" accept="video/*" onChange={(e) => update_content(e, "video")} className={`h-64 w-full border rounded-sm bg-gray-950 border-cyan-600 `}/>
                        <video src={video} className={`h-full rounded-sm `} controls></video>
                    </div>
                )
                
            case "embed":
                return (
                    <div className="relative flex-1 min-w-0 flex flex-col gap-2">
                        <label className="h-7 w-fit px-2 flex items-center gap-2 whitespace-nowrap text-sm border rounded-sm border-cyan-600 bg-gray-950 hover:border-[rgb(83,91,243)] transition-all duration-300 cursor-pointer">
                            <input type="file" accept="image/*,video/*" className="hidden" disabled={uploading} onChange={add_embed_image}/>
                            {uploading ? "uploading..." : "+ add image or video to the embed"}
                            {upload_error && <span className="text-amber-300 text-xs">failed: {upload_error}</span>}
                        </label>
                        <textarea ref={embed_area} placeholder="Embed code..." id={id} onChange={(e) => update_content(e.target.value, "embed")} value={embed ?? ""} className="p-0.5 pl-2 w-full h-40 min-h-24 resize-y bg-gray-950 border border-cyan-600 rounded-sm"/>
                        {/* how it will look in the page: full width, grows with what is inside */}
                        {embed && <div className="w-full p-3 border border-cyan-900 rounded-sm text-center font-bold break-words [&_img]:max-w-full [&_img]:mx-auto [&_iframe]:max-w-full [&_video]:max-w-full" dangerouslySetInnerHTML={{__html: embed}}></div>}
                    </div>
                )
        }
    }
    return (
        <div name={id} className={`relative flex shrink-0 mb-12 w-full ${selected_type === "embed" ? "flex-col sm:flex-row gap-2 sm:gap-0 min-h-64" : "flex-row h-64"}`}>
            <select name="content_type" className="p-0.5 pl-2 bg-gray-950 border border-cyan-600 rounded-sm max-h-7.5 mr-2" value={selected_type} onChange={(e) => set_selected_type(e.target.value)}>
                <option value="text">text</option>
                <option value="image">img</option>
                <option value="audio">audio</option>
                <option value="video">video</option>
                <option value="embed">embed_content</option>
            </select>
            {Render_content()}
            <a onClick={() => on_delete(id)} className="absolute flex justify-center items-center right-0 w-8 h-8 bg-amber-950 border border-b-amber-950 border-l-amber-950 border-t border-r hover:border-l-[rgb(83,91,243)] hover:border-b-[rgb(83,91,243)] hover:text-amber-50 rounded-bl-sm rounded-tr-sm transition-all duration-300">X</a>
            
        </div>
    )
}





function AddProject() {
    const { project_id: old_project_id } = useParams()
    const [title, set_title] = useState("")
    const [description, set_description] = useState("")
    const [status, set_status] = useState("")
    const [content_list, set_content_list] = useState([])
    // the cover of the project on the projects page: a picture sent right away to the project's folder (empty = the page picks one itself)
    const [thumbnail, set_thumbnail] = useState("")
    const [thumb_uploading, set_thumb_uploading] = useState(false)
    const [thumb_error, set_thumb_error] = useState("")
    // one id for the whole editing session, so pictures sent to the embed block go to the project's own folder before it is saved
    const new_project_id = useRef(v4())

    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)

    const navigate = useNavigate()
    
    useEffect(() => {
        async function getUser() {
            
            const { data } = await supabase.auth.getUser()
            setUser(data.user)
            setLoading(false)
        }
        getUser()
    }, [])
    useEffect(() => {
        const { data: listener } = supabase.auth.onAuthStateChange(
            (event, session) => {
                setUser(session?.user ?? null)
            }
        )
            
        
        return () => {listener.subscription.unsubscribe()}
    }, [])


    if (!loading && !user?.app_metadata?.is_admin) return <Navigate to="/projects"/>

    useEffect(() => {
        async function load_post() {
            console.log("existing project, id: ", old_project_id);

            const {data: project_data, error} = await supabase
            .from("projects")
            .select("*")
            .eq("id", old_project_id)
            .single()
            
            if (error) {
                console.error(error);
                return
            }
            
            if (!project_data) return
            set_status(project_data.status)
            set_title(project_data.title)
            set_description(project_data.description)
            set_thumbnail(project_data.thumbnail || "")
            const loaded_content = project_data.content.map((c, value) => ({
                id: crypto.randomUUID(), ...c
            }))
            set_content_list(loaded_content)

        }
        
    
        if(old_project_id) load_post() 
        else add_content_block()
    }, [])

    async function pick_thumbnail(e) {
        const file = e.target.files?.[0]
        e.target.value = ""
        if (!file) return
        set_thumb_uploading(true)
        set_thumb_error("")
        const ext = (file.name.split(".").pop() || "png").toLowerCase()
        const path = `${old_project_id ?? new_project_id.current}/thumbnail-${Date.now()}.${ext}` // a new name every time, so a replaced cover is not served from the cache
        const { error } = await supabase.storage.from("project_media").upload(path, file, { contentType: file.type || undefined, cacheControl: "31536000" })
        set_thumb_uploading(false)
        if (error) {
            console.error(error)
            set_thumb_error(error.message)
            return
        }
        set_thumbnail(supabase.storage.from("project_media").getPublicUrl(path).data.publicUrl)
    }

    async function handle_submit(e) {
        e.preventDefault()

        const editing = !!old_project_id
        const project_id = old_project_id ?? new_project_id.current
        
        
        let formated_content = []

        // read every content, passing just type and value, if its an image, upload to bucket and set bucket publicurl as value
        for (const c of content_list) {

            if (c.type != "text" && c.type != "embed") {
                console.log(c.type);
                
                const input = document.getElementById(c.id)
                const file = input.files?.[0]
                if (!file) {
                    // no new file picked: keep the link the block already has (editing a saved project)
                    if (c.value) formated_content.push({type: c.type, value: c.value})
                    continue
                }
                const ext = file.name.split('.').pop()
                if (input.files.length > 0) {
                    const file_path = `${project_id}/${c.id}.${ext}`

                    const {error: media_upload_error} = await supabase.storage
                    .from("project_media")
                    .upload(file_path, file, {upsert: true})

                    if (media_upload_error) {
                        // define error reacion here
                        console.log("content upload error down here: ");
                        console.error(media_upload_error);
                        continue
                    }

                    const {data} = supabase.storage
                    .from("project_media")
                    .getPublicUrl(file_path)

                    c.value = data.publicUrl
                }
            }
            formated_content.push({type: c.type, value:c.value})
        }

        console.log("content to be posted: ", formated_content);


        const description_input = description
        const title_input = title
        const url_title = title
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/['"!?.,\/\\#$%\^&\*;:{}=\-_`~()]/g, '')
            .trim()
            .replace(/\s+/g, '-');



        if (editing) {
            const row = {
                id: old_project_id,
                title: title_input,
                url_title: url_title,
                description: description_input,
                status: status,
                content: formated_content,
                thumbnail: thumbnail || null
            }
            let {data, error: project_submit_error} = await supabase
            .from("projects")
            .update([row])
            .eq("id", old_project_id)
            if (project_submit_error && /thumbnail/i.test(project_submit_error.message)) {
                // supabase/projects-thumbnail.sql was not run yet: save without the cover
                delete row.thumbnail
                ;({data, error: project_submit_error} = await supabase.from("projects").update([row]).eq("id", old_project_id))
            }
            if (project_submit_error) {
                console.error(project_submit_error);
                return
            }
            const { data: projects, error } = await supabase
            .from('projects')
            .select('*')
            .eq("id", old_project_id)
            
            console.log("| id: ", old_project_id)
            console.log("| url_title: ", url_title)
            console.log("| title: ", title_input)
            console.log("| description: ", description_input)
            console.log("| content: ", formated_content)
            
            console.log(projects);
            
            

        }else {
            const row = {
                id: project_id,
                title: title_input,
                url_title: url_title,
                description: description_input,
                status: status,
                content: formated_content,
                thumbnail: thumbnail || null
            }
            let {data, error: project_submit_error} = await supabase
            .from("projects")
            .insert([row])
            if (project_submit_error && /thumbnail/i.test(project_submit_error.message)) {
                // supabase/projects-thumbnail.sql was not run yet: save without the cover
                delete row.thumbnail
                ;({data, error: project_submit_error} = await supabase.from("projects").insert([row]))
            }
            if (project_submit_error) {
                console.error(project_submit_error);
                return
            }
            

        }
        
        console.log("Project added!")
        
        async function delete_post_files() {
            const {data: files, error} = await supabase.storage
            .from("project_media")
            .list(project_id)
            if (error) {
                console.error(error);
                return
            }
            if (!files.length) return

            const used_files_id = new Set ([
                ...content_list.filter(c => c.type !== "text" && c.type !== "embed")
                .map(c=> `${c.id}`)
            ])
            // pictures put inside text / embed code are used too: keep every file whose link is still in the code
            // and every file whose link is still in ANY block (image / video / audio too): block ids change each time the project is opened, so the id alone is not enough
            const written_code = [...content_list.map(c => c.value || ""), ...formated_content.map(c => c.value || "")].join("\n")

            console.log("deletação:");
            
            console.log(files);
            console.log(used_files_id);
            
            await supabase.storage
            .from("project_media")
            .remove(
                files.filter(file => {
                    const id = file.name.split(".")[0];
                    return !used_files_id.has(id) && !written_code.includes(`/${project_id}/${file.name}`) && !thumbnail.includes(`/${project_id}/${file.name}`);
                })
                .map(file => `${project_id}/${file.name}`)
            )
        }
        await delete_post_files()

        navigate("/projects")
        return
    }
    
    function add_content_block() {
        const new_block = {id: Date.now(), type: "text", value: ""}
        set_content_list([...content_list, new_block])
    }
    function update_content_block(id, new_value, type) {
    set_content_list(content_list.map(c => c.id === id ? {...c, type: type, value: new_value} : c, ))
    
    console.log("content: ", content_list)
    console.log("contento: ", JSON.stringify(content_list))
    }
    function remove_content_block(remove_id) {
        set_content_list(content_list.filter(c => c.id !== remove_id))
        if(content_list.length === 0 ) add_content_block()
    }
    async function delete_project() {
        await supabase.storage
        .from("project_media").remove(
            ((await supabase.storage
                .from("project_media")
                .list(old_project_id)
            ).data.map(file => `${old_project_id}/${file.name}`))
        )
        await supabase.from("projects")
        .delete()
        .eq("id", old_project_id)
        navigate("/projects")
    }

    return (
        <Screen>
            <Header/>
            <NavUpperBar/>
            <Sidebar/>
            <main className="relative w-screen h-[calc(100vh-7rem)] overflow-auto pt-2 px-2">
                <div className="w-full flex justify-center p-2 sm:p-8 h-9/10 sm:h-full">

                    <form className="relative w-full max-w-250 bg-gray-900 rounded-lg flex flex-col px-8 py-4 overflow-auto" onSubmit={handle_submit}>
                        <h1 className="font-bold text-4xl text-cyan-600 mb-8">Add project</h1>
                        <div className="flex flex-row justify-around gap-4">
                            <input type="text" id="title_input" className="p-0.5 pl-2 w-full bg-gray-950 border border-cyan-600 mb-4 rounded-sm" placeholder="Title" value={title} onChange={(e) => set_title(e.target.value)}/>
                            <select name="project_status" className="p-0.5 pl-2 bg-gray-950 border border-cyan-600 rounded-sm max-h-7.5 mr-2" value={status} onChange={(e) => set_status(e.target.value)}>
                                <option value="planning">planning</option>
                                <option value="active">active</option>
                                <option value="paused">paused</option>
                                <option value="completed">completed</option>
                                <option value="suspended">suspended</option>
                            </select>
                        </div>

                        <textarea type="text" id="description_input" className="p-0.5 pl-2 min-h-32 bg-gray-950 border border-cyan-600 mb-4 rounded-sm" placeholder="Description" value={description} onChange={(e) => set_description(e.target.value)}/>

                        <div className="flex flex-col sm:flex-row gap-3 sm:items-center mb-6">
                            <div className="relative w-48 aspect-video shrink-0 border border-cyan-600 rounded-sm bg-gray-950 overflow-hidden flex items-center justify-center text-xs text-cyan-700 text-center">
                                {thumbnail ? <img src={thumbnail} alt="thumbnail" className="absolute inset-0 w-full h-full object-cover"/> : <span className="px-2">no thumbnail yet</span>}
                            </div>
                            <div className="flex flex-col gap-1.5 text-sm">
                                <span className="text-cyan-600 font-semibold">Thumbnail</span>
                                <span className="text-cyan-700 text-xs">the cover on the projects page (16:9 looks best). Without one, the first image of the project is used.</span>
                                <div className="flex gap-2 items-center">
                                    <label className="h-8 px-3 flex items-center border border-cyan-600 rounded-sm bg-gray-950 text-cyan-500 cursor-pointer hover:border-[rgb(83,91,243)]">
                                        {thumb_uploading ? "uploading..." : thumbnail ? "change image" : "choose image"}
                                        <input type="file" accept="image/*" onChange={pick_thumbnail} disabled={thumb_uploading} className="hidden"/>
                                    </label>
                                    {thumbnail && <button type="button" onClick={() => set_thumbnail("")} className="h-8 px-3 border border-red-900 rounded-sm text-red-400 hover:bg-red-950 cursor-pointer">remove</button>}
                                </div>
                                {thumb_error && <span className="text-red-400 text-xs">{thumb_error}</span>}
                            </div>
                        </div>

                        {
                            content_list.map((content) => {
                                return <Content_input_div id={content.id} project_id={old_project_id ?? new_project_id.current} key={content.id} on_delete={remove_content_block} content_value={content} on_change={(val, type) => update_content_block(content.id, val, type)}></Content_input_div>
                            })
                        }


                        <a onClick={add_content_block} className="h-12 w-12 rounded-md font-bold text-3xl flex justify-center items-center pb-1.5 select-none text-cyan-600 bg-gray-950 border border-transparent hover:border-[rgb(83,91,243)] transition-all duration-300">+</a>

                        <button type="submit" className="fixed bottom-12 right-4 bg-gray-950 sm:bottom-14 sm:right-16 border-2 h-8 w-32 p-1 rounded-md border-cyan-950  hover:border-[rgb(83,91,243)] "><span className="w-full h-full select-none text-md flex items-center justify-center text-cyan-600 font-semibold">{true? "Save Project" : "Add Project"}</span></button>
                        <button type="button" onClick={delete_project} className="absolute top-4  bg-red-600 sm:right-16 border h-8 w-32 p-1 rounded-md border-cyan-950  hover:border-red-400 "><span className="w-full h-full select-none text-md flex items-center justify-center text-red-300 font-semibold">Delete project</span></button>
                    </form>
                
                </div>                
            </main>
        </Screen>

    )
    
}
export default AddProject