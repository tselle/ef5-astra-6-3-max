
function namesOf(place,giver,inn,armory,trainer,hall,tavern='The Stag',apothecary='The Wild Rose'){
 return {place,giver,inn,armory,store:armory,trainer,hall,tavern,apothecary,training:trainer+'’s Yard',temple:'Shrine of the Dawn'}
}
const thresholds=[3,5,9,13,17],kitGold=[150,500,2000,6000,12000];
function thornwick(){
 questItem('cellarKey','Brass Cellar Key');questItem('widowRing','Widow Marrow’s Ring');
 let t=home('Thornwick',19,15,'thorn_cellar','thorn_wild','inn store temple hall training');
 let cellar=hallMap('Thornwick Brewery Cellars',21,15,'brick',1,['thornwick',9,2,2],null,[
 [1,fight('The grain sacks are moving. Giant rats spill out.','rat*1d3+1')],
 [3,fight('Red legs ripple through the spilled barley.','centipede*2')],
 [2,fight('A kobold wears a brass key on a string around his neck.','kobold*3',null,12,['cellarKey'])],
 [4,fight('A clatter of stolen pot lids.','kobold*2')],[5,fight('Beetles swarm over the malt.','beetle*2')],
 [8,fight('Skarrik bows on his throne of crates. His kettle crown slips over one eye. Two guards salute with pan lids.','skarrik guard*2','thorn_kobolds',45,['p_heal'])]],
 [[1,chest('A cooper’s bundle.',14,['p_heal'])],[2,chest('The widow’s needle box.',18,['widowRing'],'dart','thorn_ring')],[3,chest('A pocket sewn into a sack.',9,['p_antivenom'])],[6,chest('Behind a row of empty casks, an oiled blade.',35,['dagger_1'])],[7,chest('The vanished wages.',28,['silver_spear'])]],
 'cellarKey',paths3,'rat*1d2');
 cellar.lockText='The mark of a brass key is scratched into the wood.';
 let w=thornWild();linkRegion(t,w);
 addModule(saga,'thornwick','E0','The Cellars of Thornwick',1,2,1,'Short','About an hour',40,{thornwick:t,thorn_cellar:cellar,thorn_wild:w},
 {thorn_kobolds:commission('A Crown of Copper','Defeat Skarrik, kobold king of the brewery.','The brewer heard a coronation under his floor. Skarrik has the cellar and our winter ale. Bring down the little king.','No tax on ale after today. That was the agreement.',150,800,null,'Look for a brass key in the east storeroom. The throne is southeast.')},
 {thorn_ring:commission('The Widow’s Ring','Return Widow Marrow’s Ring.','She pawned it to pay for seed. It was still at the brewery the night it fell.','She turns it twice on her finger and goes home smiling.',50,200,'widowRing','Search the locked needle box in the east.')},
 namesOf('Thornwick','Elder Maddoc','The Sleepy Hen','Hesk’s General Goods','Sergeant Brask','Elder’s Longhouse'),
 ['The hinge on the west cellar wall has no door.','A brass glint in the northeast store, so the brewer says.','Mother Brina keeps a fire all night.'],
 ['A kobold king has seized the village brewery and crowned himself with a kettle.','Thornwick smells of apple smoke and spilled beer. No smoke rises from the brewery. Below its floor, something small is banging on a pot.','Go north, then east to the Elder’s Longhouse. Face its door and step forward. The brewery stair is at the north end of the lane.','Maddoc hangs the battered kettle over the longhouse fire. By the third round a rider has come from Emberfall with a sealed letter.','No one comes up for the morning shift.'],'hollow')
}
function coldharrow(){
 questItem('kingSeal','Seal of the Iron King');questItem('tallyBook','Foreman’s Tally Book');
 let t=home('Coldharrow',23,17,'cold_mine','cold_wild'),w=coldWild();linkRegion(t,w);
 let mine=hallMap('Deepcut Mine',25,21,'mine',3,['cold_town',11,2,2],'cold_barrow',[
 [1,fight('A line of helmet lamps goes dark.','orc*4')],[4,fight('The air beats with wings.','bat*5')],[5,fight('Pickaxes grind against iron.','bugbear*3')],[3,fight('A thing of rust noses the rails.','rust')],[7,fight('Gorrak breaks a pit prop in two.','gorrak orc*3','cold_mine',220,['kingSeal'])],[10,fight('A pale shape at the winch.','wight skeleton*3')]],
 [[1,chest('A foreman’s desk.',50,['tallyBook'],'spear','cold_tally')],[2,chest('Lamp oil and silver.',95,['silver_warhammer'])],[8,chest('The paymaster’s strongbox.',180,['mace_1'])],[9,chest('A split ore cart.',90,['p_extraheal'])]],'kingSeal','01 04 15 12 23 26 37 56 48 59 9a ab','orc*1d4');
 let barrow=hallMap('Barrow of the Iron King',25,21,'barrow',4,['cold_mine',21,18,0],null,[
 [1,fight('The frozen procession turns.','skeleton*6')],[2,fight('A hungry wind.','wight*2')],[4,fight('Three dead heralds.','ghoul*3')],[6,fight('Cold hooves on flagstones.','worg*3')],[9,fight('A guard of shadows.','shadow*3')],[11,fight('The Iron King draws a silver line across his palm.','ironking wight*2','cold_king',450,['kingsblade'])]],
 [[2,chest('A silver cup.',140,['ruby'])],[5,chest('Funeral urns.',180,['p_extraheal'],'rune')],[8,chest('A pilgrim’s gift.',135,['ring_protect_1'])],[10,chest('A hoard of cold iron.',330,['scroll:fireball'])]],null,paths4,'zombie*1d4');
 addModule(saga,'coldharrow','E2','Barrow of the Iron King',3,5,3,'Medium','Two to three hours',150,{cold_town:t,cold_mine:mine,cold_barrow:barrow,cold_wild:w},{
 cold_mine:commission('The Broken Shift','Kill Gorrak Skullsplitter in Deepcut Mine.','No cage has come up since Gorrak broke the chain.','The cage runs again.',550,3500),
 cold_king:commission('The King Below','Lay the Iron King to rest in the barrow.','The old king takes a year from a life with a touch.','His debt is paid.',950,6800)},
 {cold_tally:commission('Names in Coal','Recover the foreman’s tally book.','Families are waiting for the list of the lost.','We can tell them now.',260,1100,'tallyBook')},
 namesOf('Coldharrow','Thane Bergen','The Bright Nail','Dunmore’s Forge','Jarl Kari','Thane’s Hall'),['Buy silver from Dunmore before you go below.','Gorrak wears the royal seal.','The king’s sword has a name.'],
 ['Deepcut miners have opened a royal grave. Something is counting the living.','A procession of empty helmets winds through Coldharrow. The thane walks last, carrying a broken chain.','Visit the Thane’s Hall and buy silver at Dunmore’s Forge. Deepcut Mine lies north.','A bell strikes once in the mine. The frozen faces melt, and the last king of iron sleeps.','The procession gains another rank.'],'ravenmoor')
}
function ravenmoor(){
 questItem('badges','Twelve Patrol Badges');
 let t=home('Fort Ravel',21,12,null,'rav_wild'),w=ravWild();linkRegion(t,w);
 let locals=[
 ['Burned Village',21,'cave',['worg*4','troll*2','hellhound*3','bugbear*4','troll worg*2','gnashrot troll*2'],'Gnashrot splits the ash with a claw.','rav_moor','A',null],
 ['Raven Keep',19,'keep',['gargoyle*3','ogre*4','witch gargoyle*2','troll*3','hellhound*4','grull ogre*3'],'Grull rises from the lord’s chair. Dust pours from a split beam.','rav_keep','B','rav_pit'],
 ['Witch-Pit',18,'pit',['shadow*4','witch*2','hellhound*4','wight*3','gargoyle*4','vharra witch*2'],'Vharra plucks a glowing thread from the air.','rav_witch',null,null]];
 let [v,k,p]=locals.map(([name,h,wall,foes,speech,q,letter,down],j)=>{
 let m=hallMap(name,25,h,wall,5+j,letter?['rav_wild',0,0,0]:['rav_keep',21,16,0],down,
 [1,4,2,7,9,11].map((r,i)=>[r,fight(i===5?speech:['They move in pairs through the gloom.','A challenge goes up.','Something stirs in the rafters.','Behind the fallen standard, teeth.','Ancient sentries turn.'][i],foes[i],i===5?q:undefined,50+i*35)]),
 (j?[2,5,8]:[2,5,8,10]).map((r,i)=>[r,!j&&!i?chest('Twelve small names on twelve brass badges.',160,['badges'],'blade','rav_patrol'):chest(['A silver nest.','A burned coffer.','The last tribute.','An iron chest.'][i],150+j*125+i*80,[['longsword_2','p_extraheal','ruby','wand_fire'][i]],i===1?'rune':undefined)]),null,j===1?'01 04 12 23 15 56 67 37 48 59 9a ab':paths4,'worg*1d3');if(letter)linkRegion(t,w,m,letter);if(!j)m.outdoor=true;return m});
 addModule(saga,'ravenmoor','E3','The Witch-Queen of Ravenmoor',5,7,4,'Large','Three hours or more',500,{rav_fort:t,rav_wild:w,rav_moor:v,rav_keep:k,rav_pit:p},{
 rav_moor:{...commission('The Causeway','Slay Gnashrot at the burned village.','Clear the troll from the causeway and my scouts can reach the keep.','The way is open.',900,6500),reveal:['rav_wild','A']},
 rav_keep:{...commission('Dust and Stone','Break Grull’s hold on Raven Keep.','A giant sits in the lord’s chair. Make it empty.','So even giants fall.',1200,9500),reveal:['rav_wild','B']},
 rav_witch:commission('The Last Raven','Defeat Vharra in the Witch-Pit beneath the keep.','Cut the thread she holds over our children.','The sky has cleared.',2400,15000)},
 {rav_patrol:commission('The Last Patrol','Return twelve patrol badges.','Find them in the ashes of the village.','Their names will stand on this wall.',450,4200,'badges')},
 namesOf('Fort Ravel','Commander Ysolde','Garrison House','The Raven Forge','Marshal Tol','Command Tent'),['Trolls mend as fast as they bleed.','Only enchanted arms cut gargoyles.','Below the giant’s seat is a stair.'],
 ['Across the moors, the Witch-Queen weaves a shroud for the north.','A raven lands on the rampart. In its beak is a strand of your hair.','Take the south gate across the moors. The burned village guards the way to Raven Keep.','The thread parts. From Thornwick to the Northern Moors the hearths burn gold again. The Emberwild Saga is ended. Your company rides on.','A raven carries one last thread.'],null)
}

