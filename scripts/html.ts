// Small DOM selection helper for the one-off legacy importer and HTTP checks.
// Selectors are fixed by these scripts. Website JavaScript is never executed.
import { parseDocument } from "htmlparser2";
import { selectAll } from "css-select";
import { Text, cloneNode, isTag, type AnyNode, type ParentNode } from "domhandler";
import { textContent, removeElement, replaceElement, appendChild } from "domutils";

class Selection {
  constructor(private nodes: AnyNode[], private previous?: Selection) {}
  get length() { return this.nodes.length; }
  first() { return new Selection(this.nodes.slice(0, 1), this); }
  attr(name: string) { const node=this.nodes[0];return node&&isTag(node)?node.attribs[name]:undefined; }
  text() { return this.nodes.map(node=>textContent(node)).join(""); }
  find(selector: string) { return new Selection(selectAll(selector, this.nodes), this); }
  each(callback: (index:number,node:AnyNode)=>void) { this.nodes.forEach((node,index)=>callback(index,node));return this; }
  remove() { this.nodes.forEach(removeElement);return this; }
  replaceWith(value:string) { this.nodes.forEach(node=>replaceElement(node,new Text(value)));return this; }
  append(value:string) { this.nodes.forEach(node=>{if("children" in node)appendChild(node as ParentNode,new Text(value));});return this; }
  clone() { return new Selection(this.nodes.map(node=>cloneNode(node,true)),this); }
  children(selector:string) { const children=this.nodes.flatMap(node=>"children" in node?node.children:[]);const matches=new Set(selectAll(selector,this.nodes));return new Selection(children.filter(node=>isTag(node)&&matches.has(node)),this); }
  end() { return this.previous||new Selection([]); }
}
export function load(html:string) {
  const document=parseDocument(html,{decodeEntities:true});
  return (input:string|AnyNode)=>new Selection(typeof input==="string"?selectAll(input,document):[input]);
}
