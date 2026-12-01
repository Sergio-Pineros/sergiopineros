export function createOpenArtWorkspace(React, demos) {
  const h=React.createElement;
  const entries=[
    {id:"first",title:"The first five minutes",short:"Create your first image",description:"A guided first run that helps creators make an image before asking them to choose a model.",note:"Start with a creative intention and a visual style. Introduce advanced settings after the first result, when the creator has a reason to explore them.",image:"scene-kitchen.webp",alt:"A child building a cardboard rocket in a warm kitchen"},
    {id:"frame",title:"Before the first frame",short:"Plan a film with an agent",description:"A film plan that makes the story, timing and credit cost visible before generation.",note:"Ask about the intended mood, then present an editable storyboard with a transparent credit estimate. The creator approves the plan before spending.",image:"scene-backyard.webp",alt:"A child and cardboard rocket in a backyard at dusk"},
    {id:"cast",title:"One character, every scene",short:"Keep your cast consistent",description:"A visual character board with a consistency lock that keeps a person recognizable across scenes.",note:"Make character identity an explicit control on the storyboard. Assign a character to each scene and toggle consistency to explore how identity can drift.",image:"scene-launch.webp",alt:"A short-haired child celebrating a cardboard rocket launch"}
  ];
  const readHash=()=>entries.find(x=>"#"+x.id===window.location.hash)?.id||"first";
  return function OpenArtWorkspace(){
    const [selected,setSelected]=React.useState(readHash);
    const [view,setView]=React.useState("demo");
    const refs=React.useRef([]);
    const workspace=React.useRef(null);
    const active=entries.find(x=>x.id===selected)||entries[0];
    const select=(id)=>{
      if(id!==selected){setSelected(id);setView("demo");}
      window.history.replaceState(null,"","#"+id);
    };
    React.useEffect(()=>{
      const onHash=()=>{setSelected(readHash());setView("demo");};
      window.addEventListener("hashchange",onHash);
      if(entries.some(x=>"#"+x.id===window.location.hash))requestAnimationFrame(()=>workspace.current?.scrollIntoView({block:"start",behavior:"auto"}));
      return()=>window.removeEventListener("hashchange",onHash);
    },[]);
    function keyNav(event,index){
      let next;
      if(event.key==="ArrowDown"||event.key==="ArrowRight")next=(index+1)%entries.length;
      else if(event.key==="ArrowUp"||event.key==="ArrowLeft")next=(index+entries.length-1)%entries.length;
      else if(event.key==="Home")next=0;
      else if(event.key==="End")next=entries.length-1;
      else return;
      event.preventDefault();select(entries[next].id);refs.current[next]?.focus();
    }
    return h("div",{className:"oa-shell"},
      h("a",{className:"oa-skip",href:"#studies"},"Skip to the prototypes"),
      h("header",{className:"oa-hero"},
        h("div",{className:"oa-topbar"},
          h("a",{className:"oa-brand",href:"https://openart.ai/",target:"_blank",rel:"noopener noreferrer","aria-label":"OpenArt"},h("img",{src:"https://openart.ai/pageforge-assets/shared/images/logo_2x.webp",alt:"OpenArt",width:154,height:32})),
          h("nav",{"aria-label":"Portfolio links"},h("a",{href:"https://www.sergiopineros.com"},"Portfolio"),h("a",{href:"https://www.linkedin.com/in/sergio-pineros-c/"},"LinkedIn"))),
        h("div",{className:"oa-intro"},
          h("p",{className:"oa-kicker"},"Independent product design study"),
          h("h1",null,"Three moments I’d design at ",h("span",null,"OpenArt.")),
          h("p",{className:"oa-lede"},"From a first image to a film with a consistent cast."))),
      h("main",{id:"studies",className:"oa-workspace",ref:workspace,"data-study":selected},
        h("div",{className:"oa-layout"},
          h("aside",{className:"oa-menu"},
            h("h2",{className:"oa-menu-title"},"Explore the studies"),
            h("div",{className:"oa-tabs",role:"tablist","aria-label":"Design studies","aria-orientation":"vertical"},
              entries.map((item,index)=>h("button",{key:item.id,type:"button",id:"oa-tab-"+item.id,ref:el=>{refs.current[index]=el;},role:"tab","aria-selected":selected===item.id,"aria-controls":"oa-panel-"+item.id,tabIndex:selected===item.id?0:-1,onClick:()=>select(item.id),onKeyDown:event=>keyNav(event,index),className:"oa-tab"},
                h("span",{className:"oa-tab-title"},item.title),
                h("span",{className:"oa-tab-subtitle"},item.short),
                h("span",{className:"oa-tab-mark","aria-hidden":true}))))),
          h("div",{className:"oa-stage"},
            entries.map(item=>h("section",{key:item.id,id:"oa-panel-"+item.id,role:"tabpanel","aria-labelledby":"oa-tab-"+item.id,hidden:selected!==item.id,className:"oa-panel"},
              h("div",{className:"oa-stage-header"},
                h("div",{className:"oa-stage-title"},h("h2",null,item.title),h("p",null,item.description)),
                h("div",{className:"oa-view-switch",role:"group","aria-label":"Study view"},
                  h("button",{type:"button","aria-pressed":view==="demo",onClick:()=>setView("demo")},"Prototype"),
                  h("button",{type:"button","aria-pressed":view==="notes",onClick:()=>setView("notes")},"Design notes"))),
              h("div",{className:"oa-demo",hidden:view!=="demo"},h(demos[item.id])),
              h("div",{className:"oa-notes",hidden:view!=="notes"},h("img",{src:"/openart/images/"+item.image,alt:item.alt,loading:"lazy",width:1152,height:576}),h("p",null,item.note))))))),
      h("footer",{className:"oa-footer"},h("span",null,"Sergio Piñeros"),h("a",{href:"https://www.sergiopineros.com"},"Portfolio"),h("a",{href:"https://www.linkedin.com/in/sergio-pineros-c/"},"LinkedIn")));
  };
}
