// Coordinates are local to each room, in metres. The plinth, hit target,
// navigation mesh and trail catalogue all refer to these same objects.
export const pieces=[
  {id:'keys',zone:'hall',x:-1.88,z:6.47,y:1.63,r:-.19,w:.9,d:.72,
   name:['Lord of the Keyboard','键盘之主'],tag:['JiJi’s typewriter','JiJi 的打字机'],
   story:['I left my computer for a moment. When I got back, the type in VS Code was enormous. JiJi had walked across the keys again. He hardly ever meows, but he has a lot to say about font size.','我离开电脑一会儿，回来时 VS Code 里的字大得吓人。JiJi 又踩了键盘。他平时几乎不叫，对字号倒是很有主见。'],
   verb:['Let JiJi type','让 JiJi 踩键盘'],result:['He’s turned up the type. That low rumble is his purr.','字又大了一号。凑近他，就能听见呼噜声。'],link:'workshop/jiji'},
  {id:'river',zone:'hall',x:-4.77,z:8.74,y:1.77,r:-.49,w:1.12,d:.72,
   name:['Two rivers, one window','两条江，一扇窗'],tag:['Wuhu & New York','芜湖与纽约'],
   story:['I’m from Wuhu, on the Yangtze. I studied computer science and game design in New York. Here I can put the two skylines on the same stretch of water. Send a paper boat from one to the other.','我来自长江边的芜湖，在纽约学计算机，也学游戏设计。在这座城堡里，两边的天际线可以隔着同一片水相望。放一只纸船从这头漂到那头吧。'],
   verb:['Send the paper boat','放纸船'],result:['One fold for each bank. The boat can sail both ways.','一折是故乡，一折是纽约。纸船也可以往回走。'],link:'study/about'},
  {id:'sprue',zone:'hall',x:4.77,z:8.74,y:1.78,r:.49,w:1.12,d:.72,
   name:['Before the first coat','上色之前'],tag:['The model kit','模型板件'],
   story:['I love Gundam SEED. With my first three Gundam Converge kits, I spent an evening sanding seams and fitting pieces together. Even the little nameplates got a color debate. I designed this winged courier for the castle.','我喜欢《高达 SEED》。做高达汇战起始套装里的前三台机体时，光是打磨合模线、试拼就花了一晚上。连铭牌要不要分别配色，我也纠结了很久。这架小小的信使是城堡里的原创机型。'],
   verb:['Snap the wings in place','拼上机翼'],result:['A last dry fit before the grey primer. Tap again to lay out the parts.','喷灰色底漆前最后一次假组。再点一下，零件就回到桌上。']},
  {id:'turn',zone:'great-hall',x:1.86,z:5.77,y:1.5,r:.36,w:.96,d:.76,
   name:['Why that move?','为什么走这一步？'],tag:['The thinking table','决策棋盘'],
   story:['For The Last Inquisition I wrote the logic that chooses an enemy’s next move. I wanted to be able to explain the choice. This little courier board borrows one idea from that work. Change what the courier values and watch the route change.','给《The Last Inquisition》写敌方回合逻辑时，我希望能说清楚它为什么这么选。这张小棋盘借用了其中一个想法。改变信使看重的东西，看看路线会怎么变。'],
   verb:['Change the priority','改变偏好'],result:['Treasure first. A longer walk picks up both stars.','优先收集。绕一点路，就可以拿到两颗星。'],alt:['Speed first. The courier takes the short bridge.','优先速度。信使抄近路过桥。'],link:'great-hall/abyssalpact'},
  {id:'paint',zone:'workshop',x:-1.89,z:5.72,y:1.61,r:-.36,w:.96,d:.72,
   name:['A head held by magnets','磁铁连接的头雕'],tag:['The paint rack','调色架'],
   story:['I paint Ultramarines, Adeptus Custodes and Kill Team squads. My Scouts have interchangeable heads, arms, shoulder pads and even bases. I like turning a head a few degrees to see who the figure seems to be looking at. Try a different finish on this castle guard.','我涂极限战士、禁军和各种 Kill Team 小队。我的侦察兵连头雕、手臂、肩甲和底座都能换。把头稍稍转几度，整个人物的视线就变了。给这位城堡卫士试一套新配色吧。'],
   verb:['Swap the head & colors','换头雕和配色'],result:['Burnished gold, red cloth and a high crest.','金色甲片、红色织物和高高的盔缨。'],alt:['Ivory plates, blue cloth and a little gold along the edges.','象牙白的甲片、深蓝色的布料，再勾一圈金边。'],link:'workshop/craft'},
  {id:'scouts',zone:'workshop',x:1.91,z:5.72,y:1.47,r:.36,w:.96,d:.72,
   name:['Three still standing','最后三人'],tag:['The blue squad','蓝色小队'],
   story:['For my first game with my painted Scout Squad, I brought nine little figures in Ultramarines blue. I was up against Murderwing. By the end only three of mine were standing. I won by a few points. The three that made it through were still at full health.','第一次带着自己涂完的侦察小队上桌，九个小人都是极限战士蓝。对面是 Murderwing。打到最后我只剩三人，靠几分优势赢了。最有意思的是，留下的三个居然全是满血。'],
   verb:['Turn to the last round','翻到最后一回合'],result:['Three out of nine. Each of them still has every point of health.','九人余三，三人满血。'],alt:['Nine painted Scouts, ready for their first game.','九名涂完的侦察兵，准备迎来第一局。'],link:'workshop/craft'},
  {id:'cards',zone:'study',x:-1.67,z:4.91,y:1.56,r:-.34,w:.86,d:.66,
   name:['27,386 records','27,386 条记录'],tag:['The card catalogue','索引卡柜'],
   story:['At NYU Libraries I checked 89 fields across 27,386 records in the Faculty Digital Archive. One of the most useful things I could do for an item was to put it back in the right collection. Pull out a drawer to see how many found their place.','在纽约大学图书馆，我核查了 Faculty Digital Archive 里 27,386 条记录的 89 个字段。对一条记录来说，很有用的一件事，就是让人重新知道它属于哪个馆藏。拉开抽屉看看吧。'],
   verb:['Open the catalogue','拉开卡片柜'],result:['I recovered collection assignments for 21,196 records using the archive API.','我通过档案库的 API 为 21,196 条记录找回了馆藏归属。'],link:'study/experience'},
  {id:'orbit',zone:'observatory',x:1.73,z:4.97,y:1.85,r:.39,w:.86,d:.67,
   name:['One frame ahead','下一帧'],tag:['The prediction engine','预测仪'],
   story:['At NYU I trained a JEPA world model on 2.5 million image and action frames. It learned to predict a representation of the next state. Here’s a much smaller thought experiment. Follow the planet, then imagine where it will be after one more tick.','在纽约大学，我用 250 万帧图像与动作数据训练了一个 JEPA 世界模型，预测下一状态的表征。这台小仪器演示的是一个更简单的想法。沿着轨迹看一看，再过一拍，行星会在哪里？'],
   verb:['Advance one frame','前进一帧'],result:['The dotted mark is a forecast. This clock uses a fixed orbit to illustrate the idea.','虚线圈标着预测位置。这里用固定轨道演示这个概念。'],link:'observatory/jepa'},
  {id:'supper',zone:'terrace',x:-1.86,z:6.1,y:1.32,r:-.32,w:1.14,d:.84,
   name:['One more bowl','再添一双筷子'],tag:['Hot pot at dusk','露台火锅'],
   story:['I made myself a hot pot dinner. It was good enough to deserve a place in this castle, so I moved the table upstairs where you can watch the city lights come on. I’ve set out an extra bowl for you.','我给自己做了顿火锅大餐。想了想，这一桌值得在城堡里占个位置，就把它搬到了能看见万家灯火的露台。给你也留了一副碗筷。'],
   verb:['Lift the lid','揭开锅盖'],result:['The city can wait. Eat while it’s hot.','趁热吃吧。夜景待会儿再看。']},
  {id:'sail',zone:'sea',x:-1.62,z:16.53,y:1.66,r:-.38,w:1.02,d:.72,
   name:['Beyond the gate','城门之外'],tag:['The tide lantern','潮汐灯'],
   story:['I wanted a front door I could actually open, a small stretch of stone to walk on, and a sea with a sky that changes as the day goes by. The castle had to have somewhere you could go just to stand still.','我想要一扇真的能推开的大门，门外有一小块能走动的石地，再往外是大海和一片会随时间变化的天空。城堡里总要有个地方，可以什么都不做。'],
   verb:['Light the lantern','点亮潮汐灯'],result:['Look for JiJi in the night sky above the real Sea Court, too.','回到海边庭院，夜里点一点星空，还能找到 JiJi。']}
];
export const places={
 hall:['The Hall','城堡大厅'],'great-hall':['The Gallery','长廊画室'],workshop:['The Workshop','工坊'],study:['The Study','书房'],observatory:['The Observatory','观星塔'],terrace:['Moon Terrace','月光露台'],sea:['Sea Court','海边庭院']
};
export const inRoom=Object.fromEntries(Object.keys(places).map(k=>[k,pieces.filter(item=>item.zone===k)]));
export const occupied=(zone,x,z)=>inRoom[zone]?.some(o=>Math.abs(x-o.x)<o.w&&Math.abs(z-o.z)<o.d);
