// Pinewater Park. Copyright (C) 2026 Pinewater Park contributors.
// SPDX-License-Identifier: GPL-3.0-only. See LICENSE.txt.
// Active tile IDs are x + y*N. Old parks default to their original gate and stride.
constexpr int MaxTiles=48*48, Max=480;
static int N=32, S=32*32, Gate=15+23*32;
static unsigned seed=47919;
unsigned pick(unsigned n){seed^=seed<<13; seed^=seed>>17; seed^=seed<<5;return seed%n;}
int clamp(int n,int a,int b){return n<a?a:n>b?b:n;}
enum{Walk,OnRide,Exit};
enum{Family=1,Thrill,Explorer,Food,Merch,Service};
// Keep all persistent guest data inside the original eight integer fields.
// Delay is elapsed queue time while walking, remaining duration when seated.
struct Walker{int pos,next,phase,target,remaining,state,delay,style;};
struct Business{
 int pos,size,price,base,upkeep,cap,attraction,open,group,kind;
 int door,busy,riders,revenue,waiting,turned;
};
static int paths[MaxTiles],adj[MaxTiles][4],degree[MaxTiles],reachable[MaxTiles],num,items,score,demand,cost,scenery,arrivals;
static int visit[MaxTiles];static Walker people[Max];static Business rides[MaxTiles];
static int gateFee=4,benchmark=4,market=0,demandPercent=100,ratingDelta=0;
static int kinds[MaxTiles+1],groups[7],live,active;
static int weights[MaxTiles];
// Share distance fields across all visitors targeting a door. Keep the gate in
// slot zero and recycle the remaining slots so memory stays bounded on mobile.
constexpr int Fields=256;
static short distanceMap[Fields][MaxTiles];
static int slotFor[MaxTiles],originOf[Fields],nextSlot=1;
static bool connected=false;
void clearFields(){
 for(int p=0;p<S;p++)slotFor[p]=-1;
 for(int i=0;i<Fields;i++)originOf[i]=-1;
 nextSlot=1;connected=false;
}
const short* distances(int origin){
 int slot=slotFor[origin];
 if(slot>=0)return distanceMap[slot];
 if(origin==Gate)slot=0;
 else{
  slot=nextSlot++;
  if(nextSlot==Fields)nextSlot=1;
  if(originOf[slot]>=0)slotFor[originOf[slot]]=-1;
 }
 originOf[slot]=origin;slotFor[origin]=slot;
 short* d=distanceMap[slot];
 int q[MaxTiles],head=0,end=0;
 for(int i=0;i<S;i++)d[i]=-1;
 d[origin]=0;q[end++]=origin;
 while(head<end){
  int p=q[head++];
  for(int j=0;j<degree[p];j++){
   int n=adj[p][j];if(d[n]<0){q[end++]=n;d[n]=d[p]+1;}
  }
 }
 return d;
}
int choice(const Walker& v){
 int total=0,segment=1+v.style%3,prev=v.target<0?-1:visit[v.target];
 for(int i=0;i<items;i++){
  const auto& b=rides[i]; weights[i]=0;
  if(!b.open||b.door<0||(i==prev&&active>1))continue;
  int w=100;
  if(b.group<=Explorer){
   w=b.group==segment?220:(segment==Explorer||b.group==Explorer?100:64);
   w=w*(18+b.attraction)/40;
  }else if(b.group==Food){
   w=v.remaining==2?168:60;
  }else if(b.group==Merch){
   w=v.remaining==1?(segment==Family?240:168):36;
  }else{
   w=v.remaining==2?74:27;
  }
  if(prev>=0&&rides[prev].kind==b.kind)w=w/4;
  else if(prev>=0&&rides[prev].group==b.group&&b.group>=Food)w=w/5;
  // A very cheap kiosk should not consume every decision in a large park.
  w=w*(b.base+2)/(b.price+2);
  if(b.busy>=b.cap)w=w*b.cap/(2*b.cap+4*b.waiting);
  weights[i]=clamp(w,1,800);total+=weights[i];
 }
 if(!total)return -1;
 int draw=pick(total);
 for(int i=0;i<items;i++){draw-=weights[i];if(draw<0)return rides[i].pos;}
 return -1;
}
void depart(Walker& w){w.state=Exit;w.target=-1;w.delay=0;}
void decline(Walker& w,Business& b){
 b.turned++;w.delay=0;
 if(active<2||pick(5)==0)depart(w);
 else w.target=choice(w);
}
extern "C" {
__attribute__((export_name("walkers"))) int walkers(){return (int)(long)people;}
__attribute__((export_name("count"))) int count(){return num;}
__attribute__((export_name("rating"))) int rating(){return score;}
__attribute__((export_name("capacity"))) int capacity(){return demand;}
__attribute__((export_name("operating"))) int operating(){return cost;}
__attribute__((export_name("arrived"))) int arrived(){return arrivals;}
__attribute__((export_name("rng"))) int rng(){return (int)seed;}
__attribute__((export_name("fairGate"))) int fairGate(){return benchmark;}
__attribute__((export_name("configure"))) void configure(int gate,int percent,int rating,int segment){
 gateFee=clamp(gate,0,20);demandPercent=clamp(percent,0,300);
 ratingDelta=clamp(rating,-100,100);market=clamp(segment,0,3);
}
__attribute__((export_name("reset"))) void reset(int decor){
 items=0;scenery=clamp(decor,0,35);configure(4,100,0,0);
 clearFields();
 for(int i=0;i<S;i++){paths[i]=0;degree[i]=0;visit[i]=-1;}
}
// Call when opening a park, before restoring guests or rebuilding attractions.
__attribute__((export_name("grid"))) int grid(int side,int gateIndex){
 if((side!=20&&side!=32&&side!=48)||gateIndex<0||gateIndex>=side*side)return 0;
 N=side;S=side*side;Gate=gateIndex;
 num=live=active=arrivals=demand=cost=score=0;
 reset(0);return 1;
}
__attribute__((export_name("path"))) void path(int p){if(p>=0&&p<S)paths[p]=1;}
__attribute__((export_name("add"))) void add(int p,int size,int price,int base,int expense,int cap,int appeal,int open,int group,int kind){
 if(items>=S||p<0||p>=S||visit[p]>=0)return;
 if(group<Family||group>Service)group=size<3?Food:Family;
 if(kind<1||kind>S)kind=p+1;
 visit[p]=items;
 rides[items++]={p,clamp(size,1,N),clamp(price,0,30),clamp(base,1,30),expense,clamp(cap,1,Max),
                 clamp(appeal,0,128),open,group,kind,-1,0,0,0,0,0};
}
// Door position, riders aboard, tickets sold, gross sales, current queue,
// visitors turned away. Event counters cover the period since reset().
__attribute__((export_name("stat"))) int stat(int p,int field){
 if(p<0||p>=S||visit[p]<0)return -1;
 auto& b=rides[visit[p]];
 return field==0?b.door:field==1?b.busy:field==2?b.riders:field==3?b.revenue:field==4?b.waiting:field==5?b.turned:-1;
}
__attribute__((export_name("accessible"))) int accessible(int p){return connected&&p>=0&&p<S&&distanceMap[0][p]>=0;}
__attribute__((export_name("connect"))) void connect(){
 int offsets[4]={-1,1,-N,N};paths[Gate]=1;clearFields();
 for(int p=0;p<S;p++){
  degree[p]=0;kinds[p]=0;
  if(!paths[p])continue;
  for(int j=0;j<4;j++){int n=p+offsets[j];if(n>=0&&n<S&&paths[n]&&!(j==0&&p%N==0)&&!(j==1&&p%N==N-1))adj[p][degree[p]++]=n;}
 }
 kinds[S]=0;for(int i=0;i<=Service;i++)groups[i]=0;
 const auto* dist=distances(Gate);connected=true;live=0;
 for(int p=0;p<S;p++)if(dist[p]>=0)reachable[live++]=p;
 int appeal=0,over=0,closed=0,unique=0,shops=0;cost=0;active=0;
 for(int i=0;i<items;i++){
  auto& b=rides[i];int x=b.pos%N;
  b.door=-1;b.busy=b.waiting=0;
  for(int l=0;l<b.size;l++){
   int opts[4]={b.pos+l+N*b.size,b.pos+N*l+b.size,b.pos+l-N,b.pos+N*l-1};
   for(int k=0;k<4;k++){int p=opts[k];if(p<0||p>=S||(k==1&&x+b.size>=N)||(k==3&&x==0)||dist[p]<0)continue;
    if(b.door<0||dist[p]<dist[b.door])b.door=p;}
  }
  cost+=b.open?b.upkeep:b.upkeep/5;
  if(b.door<0||!b.open){closed++;continue;}
  active++;groups[b.group]++;
  int repeat=kinds[b.kind]++;
  int extra=clamp(b.price-b.base,0,30);
  over+=extra*10/(b.base+1);
  int draw=b.attraction*(b.base+1)/(b.base+1+extra);
  if(repeat)draw=draw/(1+repeat);
  if(b.group<=Explorer){if(!repeat)unique++;appeal+=draw;}
  else shops+=draw;
 }
 // Repeated attractions still supply seats, but yield less new demand.
 int variety=(groups[Family]>0)+(groups[Thrill]>0)+(groups[Explorer]>0);
 appeal+=clamp(shops,0,unique*9);
 benchmark=clamp(4+unique/3+(groups[Merch]>0)+(groups[Service]>0),0,14);
 int costly=clamp(gateFee-benchmark,0,20);
 int amenities=(groups[Merch]>0)*2+(groups[Food]>0)*2+(groups[Service]>0)*2;
 score=clamp(43+clamp(appeal/6,0,34)+clamp(scenery,0,24)/2+variety*2+amenities
             -clamp(closed*2,0,14)-clamp(over*2,0,40)-costly*3+ratingDelta,10,99);
 int priceFactor=clamp(100-9*costly+clamp(benchmark-gateFee,0,4)*2,12,108);
 int baseDraw=live>1&&unique?10+appeal+clamp(scenery,0,20):0;
 demand=clamp((baseDraw*score/96)*priceFactor/100*demandPercent/100,0,Max);
 for(int i=0;i<num;i++){
  auto& w=people[i];
  if(!accessible(w.pos)||!accessible(w.next)){w.pos=w.next=Gate;w.phase=0;w.state=Walk;w.delay=0;}
  int idx=w.target<0||w.target>=S?-1:visit[w.target];
  if(idx<0||!rides[idx].open||rides[idx].door<0||w.state==Exit){
   w.target=-1;w.delay=0;if(w.state==OnRide)w.state=Walk;
  }else if(w.state==OnRide)rides[idx].busy++;
  else if(w.delay>0){
   if(w.pos==rides[idx].door&&w.next==w.pos)rides[idx].waiting++;
   else w.delay=0;
  }
 }
}
__attribute__((export_name("enter"))) void enter(int p){
 if(num>=Max||p<0||p>=S)return;
 int style=pick(4096);
 if(market&&pick(100)<55)style=(style/3%1365)*3+(market-1);
 auto& w=people[num++];w={p,p,0,-1,2+(int)pick(5),Walk,0,style};w.target=choice(w);
}
__attribute__((export_name("begin"))) void begin(int n,int randomSeed){
 seed=randomSeed?(unsigned)randomSeed:47919;num=0;
 for(int i=0;i<n&&i<Max&&live;i++)enter(reachable[pick(live)]);
}
__attribute__((export_name("restore"))) void restore(int n,int randomSeed){num=n>=0&&n<=Max?n:0;seed=randomSeed?(unsigned)randomSeed:47919;}
__attribute__((export_name("step"))) int step(int tick){
 int money=0;arrivals=0;
 int interval=demand>300?1:demand>165?2:3;
 if(tick%interval==0&&num<demand){enter(Gate);arrivals++;money+=gateFee;}
 if(tick%80==0)money-=cost;
 for(int i=0;i<num;i++){
  Walker& w=people[i];int idx=w.target>=0?visit[w.target]:-1;
  if(w.state==OnRide){
   if(--w.delay>0)continue;
   if(idx>=0)rides[idx].busy--;w.delay=0;
   if(w.remaining>1){w.remaining--;w.state=Walk;w.target=choice(w);}
   else{w.remaining=0;depart(w);}
  }
  w.phase+=89+(w.style%44);if(w.phase<1024)continue;w.phase-=1024;
  int prev=w.pos;w.pos=w.next;w.next=w.pos;
  if(w.state==Walk&&w.target<0){w.target=choice(w);if(w.target<0)depart(w);}
  idx=w.target>=0?visit[w.target]:-1;
  if(idx>=0){
   auto& b=rides[idx];if(w.pos==b.door){
    if(!w.delay&&b.price>b.base&&pick(b.price)>=unsigned(b.base)){decline(w,b);continue;}
    // Recheck capacity every walking stride. Patience depends on the guest,
    // not on frame rate. New arrivals cannot skip an existing queue.
    if(b.busy>=b.cap||(!w.delay&&b.waiting)){
     if(!w.delay)b.waiting++;
     if(++w.delay>4+((w.style/3)%12)){b.waiting--;decline(w,b);}
     continue;
    }
    if(w.delay)b.waiting--;
    w.state=OnRide;
    w.delay=clamp((b.group<=Explorer?124:56)+b.attraction+(int)pick(48),1,200);
    b.busy++;b.riders++;money+=b.price;b.revenue+=b.price;continue;
   }
  }
  if(w.state==Exit&&w.pos==Gate){people[i]=people[--num];--i;continue;}
  int dst=w.state==Exit?Gate:idx>=0?rides[idx].door:-1;
  const short* d=dst>=0?distances(dst):nullptr;
  int best=99999;
  for(int j=0;j<degree[w.pos];j++){int n=adj[w.pos][j];int k=(d?d[n]*10:0)+(int)pick(12)+(n==prev?8:0);
   if(k<best){best=k;w.next=n;}}
 }
 return money;
}
}
