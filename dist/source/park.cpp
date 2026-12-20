// Pinewater Park. Copyright (C) 2026 Pinewater Park contributors.
// SPDX-License-Identifier: GPL-3.0-only. See LICENSE.txt.
constexpr int N=32, S=N*N, Max=280, Gate=15+23*N;
static unsigned seed=47919;
unsigned pick(unsigned n){seed^=seed<<13; seed^=seed>>17; seed^=seed<<5;return seed%n;}
enum{Walk,OnRide,Exit};
struct Walker{int pos,next,phase,target,remaining,state,delay,style;};
struct Business{int pos,size,price,base,upkeep,cap,attraction,open,door,busy,riders,revenue;};
static int paths[S],adj[S][4],degree[S],dist[S],reachable[S],num,items,score,demand,cost,scenery,arrivals;
static int visit[S];static Walker people[Max];static Business rides[S];
void flood(int origin,int* d){
 int q[S],head=0,end=0;
 for(int i=0;i<S;i++)d[i]=-1;
 d[origin]=0;q[end++]=origin;
 while(head<end){int p=q[head++];for(int j=0;j<degree[p];j++){
  int n=adj[p][j];if(d[n]<0){q[end++]=n;d[n]=d[p]+1;}
 }}
}
int choice(Walker& v){
 int best=-1;unsigned value=0;
 for(int i=0;i<items;i++){
  auto& b=rides[i]; if(!b.open||b.door<0||b.busy>=b.cap||b.pos==v.target)continue;
  unsigned a=(1+pick(500))*b.base/(b.price+1);if(a>value){value=a;best=b.pos;}
 }
 return best;
}
extern "C" {
__attribute__((export_name("walkers"))) int walkers(){return (int)(long)people;}
__attribute__((export_name("count"))) int count(){return num;}
__attribute__((export_name("rating"))) int rating(){return score;}
__attribute__((export_name("capacity"))) int capacity(){return demand;}
__attribute__((export_name("operating"))) int operating(){return cost;}
__attribute__((export_name("arrived"))) int arrived(){return arrivals;}
__attribute__((export_name("rng"))) int rng(){return (int)seed;}
__attribute__((export_name("reset"))) void reset(int decor){items=0;scenery=decor;for(int i=0;i<S;i++){paths[i]=0;degree[i]=0;visit[i]=-1;}}
__attribute__((export_name("path"))) void path(int p){if(p>=0&&p<S)paths[p]=1;}
__attribute__((export_name("add"))) void add(int p,int size,int price,int base,int expense,int cap,int appeal,int open){
 if(items<S&&p>=0&&p<S){visit[p]=items;rides[items++]={p,size,price,base,expense,cap,appeal,open,-1,0,0,0};}
}
__attribute__((export_name("stat"))) int stat(int p,int field){
 if(p<0||p>=S||visit[p]<0)return -1;
 auto& b=rides[visit[p]];
 return field==0?b.door:field==1?b.busy:field==2?b.riders:b.revenue;
}
__attribute__((export_name("accessible"))) int accessible(int p){return p>=0&&p<S&&dist[p]>=0;}
__attribute__((export_name("connect"))) void connect(){
 int offsets[4]={-1,1,-N,N};paths[Gate]=1;
 for(int p=0;p<S;p++)if(paths[p]){
  for(int j=0;j<4;j++){int n=p+offsets[j];if(n>=0&&n<S&&paths[n]&&!(j==0&&p%N==0)&&!(j==1&&p%N==N-1))adj[p][degree[p]++]=n;}
 }
 flood(Gate,dist);int live=0;for(int p=0;p<S;p++)if(dist[p]>=0)reachable[live++]=p;
 int appeal=0,over=0,closed=0;cost=0;
 for(int i=0;i<items;i++){
  auto& b=rides[i];int x=b.pos%N,y=b.pos/N;
  for(int l=0;l<b.size;l++){
   int opts[4]={b.pos+l+N*b.size,b.pos+N*l+b.size,b.pos+l-N,b.pos+N*l-1};
   for(int k=0;k<4;k++){int p=opts[k];if(p<0||p>=S||(k==1&&x+b.size>=N)||(k==3&&x==0)||dist[p]<0)continue;
    if(b.door<0||dist[p]<dist[b.door])b.door=p;}
  }
  cost+=b.open?b.upkeep:b.upkeep/5;
  if(b.door<0||!b.open){closed++;continue;}
  int extra=b.price-b.base; if(extra>0)over+=extra*4;
  appeal+=b.attraction*(b.base+1)/(1+(extra>0?b.price:b.base));
 }
 score=47+appeal/5+(scenery>24?24:scenery)/2-closed*3-over;
 if(score>99)score=99;if(score<10)score=10;
 demand=live>1?(10+appeal+(scenery>35?35:scenery))*score/96:0;if(demand>Max)demand=Max;
 for(int i=0;i<num;i++){
  auto& w=people[i];
  if(!accessible(w.pos)||!accessible(w.next)){w.pos=w.next=Gate;w.phase=0;w.state=Walk;}
  int idx=w.target<0?-1:visit[w.target];
  if(idx<0||!rides[idx].open||rides[idx].door<0||w.state==Exit){w.target=-1;if(w.state==OnRide)w.state=Walk;}
  else if(w.state==OnRide)rides[idx].busy++;
 }
}
__attribute__((export_name("enter"))) void enter(int p){
 auto& w=people[num++];w={p,p,0,-1,2+(int)pick(5),Walk,0,(int)pick(4096)};w.target=choice(w);
}
__attribute__((export_name("begin"))) void begin(int n,int randomSeed){
 seed=randomSeed?(unsigned)randomSeed:47919;num=0;int live=0;for(int p=0;p<S;p++)if(accessible(p))reachable[live++]=p;
 for(int i=0;i<n&&i<Max;i++)enter(reachable[pick(live)]);
}
__attribute__((export_name("restore"))) void restore(int n,int randomSeed){num=n>=0&&n<=Max?n:0;seed=randomSeed?(unsigned)randomSeed:47919;}
__attribute__((export_name("step"))) int step(int tick){
 int money=0;arrivals=0;
 if(tick%7==0 && num<demand){enter(Gate);arrivals++;money+=4;}
 if(tick%80==0)money-=cost;
 for(int i=0;i<num;i++){
  Walker& w=people[i];int idx=w.target>=0?visit[w.target]:-1;
  if(w.state==OnRide){
   if(--w.delay>0)continue;
   if(idx>=0)rides[idx].busy--;w.state=--w.remaining>0?Walk:Exit;
   w.target=w.state==Walk?choice(w):-1;
  }
  w.phase+=89+(w.style%44);if(w.phase<1024)continue;w.phase-=1024;
  int prev=w.pos;w.pos=w.next;w.next=w.pos;
  if(w.state==Walk&&w.target<0){w.target=choice(w);if(w.target<0&&(pick(10)==0||num>demand))w.state=Exit;}
  idx=w.target>=0?visit[w.target]:-1;
  if(idx>=0){
   auto& b=rides[idx];if(w.pos==b.door){
    if(b.busy>=b.cap||pick(100)>(unsigned)(b.base*100/(b.price+1))){w.target=choice(w);continue;}
    w.state=OnRide;w.delay=20+b.attraction+(int)pick(43);b.busy++;b.riders++;money+=b.price;b.revenue+=b.price;continue;
   }
  }
  if(w.state==Exit&&w.pos==Gate){people[i]=people[--num];--i;continue;}
  int dst=w.state==Exit?Gate:idx>=0?rides[idx].door:-1;
  if(dst>=0)flood(dst,reachable);
  int best=99999;
  for(int j=0;j<degree[w.pos];j++){int n=adj[w.pos][j];int k=(dst>=0?reachable[n]*10:0)+(int)pick(12)+(n==prev?8:0);
   if(k<best){best=k;w.next=n;}}
 }
 return money;
}
}
