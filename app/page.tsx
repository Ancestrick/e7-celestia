"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase, supabaseConfigured } from "@/lib/supabase";

type Hero = { id: string; game_id: string; name: string; element: string | null; class: string | null; rarity: number | null; portrait_url?: string | null };

const portraitPaths: Record<string,string> = {"holiday_yufine":"heroes/face/holiday_yufine.png","edward_elric":"heroes/face/edward_elric.png","benimaru":"heroes/face/benimaru.png","cermia":"heroes/face/cermia.png","frida":"heroes/face/frida.png","abigail":"heroes/face/abigail.png","ainos_2_0":"heroes/face/ainos_2_0.png","requiemroar":"heroes/face/requiemroar.png","otillie":"heroes/face/otillie.png","commander_lorina":"heroes/face/commander_lorina.png","shadow_knight_pyllis":"heroes/face/shadow_knight_pyllis.png","hurado":"heroes/face/hurado.png","chaos_sect_axe":"heroes/face/chaos_sect_axe.png","suthan":"heroes/face/suthan.png","hasol":"heroes/face/hasol.png","pernilla":"heroes/face/pernilla.png","sven":"heroes/face/sven.png","all_rounder_wanda":"heroes/face/all_rounder_wanda.png","penelope":"heroes/face/penelope.png","juni":"heroes/face/juni.png","batisse":"heroes/face/batisse.png","sonia":"heroes/face/sonia.png","jecht":"heroes/face/jecht.png","mirsa":"heroes/face/mirsa.png","savior_adin":"heroes/face/savior_adin.png","yoonryoung":"heroes/face/yoonryoung.png","gunther":"heroes/face/gunther.png","adlay":"heroes/face/adlay.png","celeste":"heroes/face/celeste.png","talia":"heroes/face/talia.png","gloomyrain":"heroes/face/gloomyrain.png","leah":"heroes/face/leah.png","kiris":"heroes/face/kiris.png","camilla":"heroes/face/camilla.png","captain_rikoris":"heroes/face/captain_rikoris.png","lilka":"heroes/face/lilka.png","unbound_knight_arowell":"heroes/face/unbound_knight_arowell.png","magic_scholar_doris":"heroes/face/magic_scholar_doris.png","elson":"heroes/face/elson.png","lucy":"heroes/face/lucy.png","kikirat_v2":"heroes/face/kikirat_v2.png","eaton":"heroes/face/eaton.png","vigilante_leader_glenn":"heroes/face/vigilante_leader_glenn.png","bernard":"heroes/face/bernard.png","verdant_adin":"heroes/face/verdant_adin.png","doll_maker_pearlhorizon":"heroes/face/doll_maker_pearlhorizon.png","ezra":"heroes/face/ezra.png","righteous_thief_roozid":"heroes/face/righteous_thief_roozid.png","aither":"heroes/face/aither.png","orte":"heroes/face/orte.png","falconer_kluri":"heroes/face/falconer_kluri.png","shepherd_jena":"heroes/face/shepherd_jena.png","mercenary_helga":"heroes/face/mercenary_helga.png","mucacha":"heroes/face/mucacha.png","silvertide_christy":"heroes/face/silvertide_christy.png","mistychain":"heroes/face/mistychain.png","serene_purity_adin":"heroes/face/serene_purity_adin.png","angelic_montmorancy":"heroes/face/angelic_montmorancy.png","ains":"heroes/face/ains.png","muse_rima":"heroes/face/muse_rima.png","ian":"heroes/face/ian.png","mascot_hazel":"heroes/face/mascot_hazel.png","bask":"heroes/face/bask.png","muwi":"heroes/face/muwi.png","taranor_royal_guard":"heroes/face/taranor_royal_guard.png","researcher_carrot":"heroes/face/researcher_carrot.png","summers_disciple_alexa":"heroes/face/summers_disciple_alexa.png","ragnvald":"heroes/face/ragnvald.png","helen":"heroes/face/helen.png","taranor_guard":"heroes/face/taranor_guard.png","enott":"heroes/face/enott.png","talaz":"heroes/face/talaz.png","judith":"heroes/face/judith.png","zealot_carmainerose":"heroes/face/zealot_carmainerose.png","hataan":"heroes/face/hataan.png","lena":"heroes/face/lena.png","chaos_inquisitor":"heroes/face/chaos_inquisitor.png","champion_zerato":"heroes/face/champion_zerato.png","sinful_angelica":"heroes/face/sinful_angelica.png","shooting_star_achates":"heroes/face/shooting_star_achates.png","auxiliary_lots":"heroes/face/auxiliary_lots.png","nemunas":"heroes/face/nemunas.png","januta":"heroes/face/januta.png","melany":"heroes/face/melany.png","tieria":"heroes/face/tieria.png","assassin_cidd":"heroes/face/assassin_cidd.png","roaming_warrior_leo":"heroes/face/roaming_warrior_leo.png","crescent_moon_rin":"heroes/face/crescent_moon_rin.png","claudia":"heroes/face/claudia.png","godmother":"heroes/face/godmother.png","holy_flame_adin":"heroes/face/holy_flame_adin.png","azalea":"heroes/face/azalea.png","adventurer_ras":"heroes/face/adventurer_ras.png","celestial_mercedes":"heroes/face/celestial_mercedes.png","blood_blade_karin":"heroes/face/blood_blade_karin.png","peacemaker_furious":"heroes/face/peacemaker_furious.png","kitty_clarissa":"heroes/face/kitty_clarissa.png","angel_of_light_angelica":"heroes/face/angel_of_light_angelica.png","great_chief_khawana":"heroes/face/great_chief_khawana.png","infinite_horizon_achates":"heroes/face/infinite_horizon_achates.png","guider_aither":"heroes/face/guider_aither.png","troublemaker_crozet":"heroes/face/troublemaker_crozet.png","benevolent_romann":"heroes/face/benevolent_romann.png","abyssal_yufine":"heroes/face/abyssal_yufine.png","assassin_coli":"heroes/face/assassin_coli.png","last_piece_karin":"heroes/face/last_piece_karin.png","blaze_dingo":"heroes/face/blaze_dingo.png","wanderer_silk":"heroes/face/wanderer_silk.png","bad_cat_armin":"heroes/face/bad_cat_armin.png","watcher_schuri":"heroes/face/watcher_schuri.png","fallen_cecilia":"heroes/face/fallen_cecilia.png","fighter_maya":"heroes/face/fighter_maya.png","tempest_surin":"heroes/face/tempest_surin.png","shadow_rose":"heroes/face/shadow_rose.png","moon_bunny_dominiel":"heroes/face/moon_bunny_dominiel.png","assassin_cartuja":"heroes/face/assassin_cartuja.png","general_purrgis":"heroes/face/general_purrgis.png","rose":"heroes/face/rose.png","cartuja":"heroes/face/cartuja.png","rin":"heroes/face/rin.png","silk":"heroes/face/silk.png","kizuna_ai":"heroes/face/kizuna_ai.png","coli":"heroes/face/coli.png","clarissa":"heroes/face/clarissa.png","angelica":"heroes/face/angelica.png","purrgis":"heroes/face/purrgis.png","crozet":"heroes/face/crozet.png","leo":"heroes/face/leo.png","lots":"heroes/face/lots.png","zerato":"heroes/face/zerato.png","romann":"heroes/face/romann.png","dominiel":"heroes/face/dominiel.png","armin":"heroes/face/armin.png","free_spirit_tieria":"heroes/face/free_spirit_tieria.png","cidd":"heroes/face/cidd.png","karin":"heroes/face/karin.png","furious":"heroes/face/furious.png","schuri":"heroes/face/schuri.png","death_dealer_ray":"heroes/face/death_dealer_ray.png","achates":"heroes/face/achates.png","mercedes":"heroes/face/mercedes.png","specter_tenebria":"heroes/face/specter_tenebria.png","zio":"heroes/face/zio.png","veronica":"heroes/face/veronica.png","corvus":"heroes/face/corvus.png","maya":"heroes/face/maya.png","serila":"heroes/face/serila.png","dingo":"heroes/face/dingo.png","blood_moon_haste":"heroes/face/blood_moon_haste.png","requiem_roana":"heroes/face/requiem_roana.png","eternal_wanderer_ludwig":"heroes/face/eternal_wanderer_ludwig.png","khawana":"heroes/face/khawana.png","khawazu":"heroes/face/khawazu.png","archdemons_shadow":"heroes/face/archdemons_shadow.png","surin":"heroes/face/surin.png","baiken":"heroes/face/baiken.png","operator_sigret":"heroes/face/operator_sigret.png","remnant_violet":"heroes/face/remnant_violet.png","lone_crescent_bellona":"heroes/face/lone_crescent_bellona.png","desert_jewel_basar":"heroes/face/desert_jewel_basar.png","ainz_ooal_gown":"heroes/face/ainz_ooal_gown.png","sea_phantom_politis":"heroes/face/sea_phantom_politis.png","briar_witch_iseria":"heroes/face/briar_witch_iseria.png","martial_artist_ken":"heroes/face/martial_artist_ken.png","apocalypse_ravi":"heroes/face/apocalypse_ravi.png","architect_laika":"heroes/face/architect_laika.png","solitaria_of_the_snow":"heroes/face/solitaria_of_the_snow.png","closer_charles":"heroes/face/closer_charles.png","arbiter_vildred":"heroes/face/arbiter_vildred.png","pirate_captain_flan":"heroes/face/pirate_captain_flan.png","designer_lilibet":"heroes/face/designer_lilibet.png","dark_corvus":"heroes/face/dark_corvus.png","straze":"heroes/face/straze.png","dragon_king_sharun":"heroes/face/dragon_king_sharun.png","faithless_lidica":"heroes/face/faithless_lidica.png","maid_chloe":"heroes/face/maid_chloe.png","navy_captain_landy":"heroes/face/navy_captain_landy.png","urban_shadow_choux":"heroes/face/urban_shadow_choux.png","ruele_of_light":"heroes/face/ruele_of_light.png","sylvan_sage_vivian":"heroes/face/sylvan_sage_vivian.png","new_moon_luna":"heroes/face/new_moon_luna.png","dragon_bride_senya":"heroes/face/dragon_bride_senya.png","silver_blade_aramintha":"heroes/face/silver_blade_aramintha.png","spirit_eye_celine":"heroes/face/spirit_eye_celine.png","ludwig":"heroes/face/ludwig.png","roana":"heroes/face/roana.png","judge_kise":"heroes/face/judge_kise.png","empyrean_ilynav":"heroes/face/empyrean_ilynav.png","belian":"heroes/face/belian.png","basar":"heroes/face/basar.png","ram":"heroes/face/ram.png","bellona":"heroes/face/bellona.png","ae_giselle":"heroes/face/ae_giselle.png","astromancer_elena":"heroes/face/astromancer_elena.png","little_queen_charlotte":"heroes/face/little_queen_charlotte.png","ambitious_tywin":"heroes/face/ambitious_tywin.png","ocean_breeze_luluca":"heroes/face/ocean_breeze_luluca.png","iseria":"heroes/face/iseria.png","landy":"heroes/face/landy.png","last_rider_krau":"heroes/face/last_rider_krau.png","pavel":"heroes/face/pavel.png","destina":"heroes/face/destina.png","ray":"heroes/face/ray.png","vivian":"heroes/face/vivian.png","violet":"heroes/face/violet.png","command_model_laika":"heroes/face/command_model_laika.png","vildred":"heroes/face/vildred.png","alencia":"heroes/face/alencia.png","midnight_gala_lilias":"heroes/face/midnight_gala_lilias.png","ervalen":"heroes/face/ervalen.png","blooming_lidica":"heroes/face/blooming_lidica.png","fumyr":"heroes/face/fumyr.png","rimuru":"heroes/face/rimuru.png","zahhak":"heroes/face/zahhak.png","diene":"heroes/face/diene.png","elena":"heroes/face/elena.png","celine":"heroes/face/celine.png","yufine":"heroes/face/yufine.png","arunka":"heroes/face/arunka.png","laia":"heroes/face/laia.png","fairytale_tenebria":"heroes/face/fairytale_tenebria.png","emilia":"heroes/face/emilia.png","luluca":"heroes/face/luluca.png","charles":"heroes/face/charles.png","mort":"heroes/face/mort.png","senya":"heroes/face/senya.png","albedo":"heroes/face/albedo.png","immortal_wukong":"heroes/face/immortal_wukong.png","eda":"heroes/face/eda.png","zeno":"heroes/face/zeno.png","birgitta":"heroes/face/birgitta.png","seaside_bellona":"heroes/face/seaside_bellona.png","ran":"heroes/face/ran.png","riza_hawkeye":"heroes/face/riza_hawkeye.png","dizzy":"heroes/face/dizzy.png","tenebria":"heroes/face/tenebria.png","lua":"heroes/face/lua.png","tywin":"heroes/face/tywin.png","krau":"heroes/face/krau.png","sigret":"heroes/face/sigret.png","ae_ningning":"heroes/face/ae_ningning.png","rem":"heroes/face/rem.png","taeyou":"heroes/face/taeyou.png","sez":"heroes/face/sez.png","byblis":"heroes/face/byblis.png","ae_karina":"heroes/face/ae_karina.png","brieg":"heroes/face/brieg.png","choux":"heroes/face/choux.png","peira":"heroes/face/peira.png","lethe":"heroes/face/lethe.png","tamarinne":"heroes/face/tamarinne.png","yuna":"heroes/face/yuna.png","cerise":"heroes/face/cerise.png","aria":"heroes/face/aria.png","elvira":"heroes/face/elvira.png","luna":"heroes/face/luna.png","kise":"heroes/face/kise.png","shuna":"heroes/face/shuna.png","chloe":"heroes/face/chloe.png","elphelt":"heroes/face/elphelt.png","melissa":"heroes/face/melissa.png","ravi":"heroes/face/ravi.png","ae_winter":"heroes/face/ae_winter.png","jenua":"heroes/face/jenua.png","eligos":"heroes/face/eligos.png","summertime_iseria":"heroes/face/summertime_iseria.png","charlotte":"heroes/face/charlotte.png","nahkwol":"heroes/face/nahkwol.png","aramintha":"heroes/face/aramintha.png","hwayoung":"heroes/face/hwayoung.png","shalltear":"heroes/face/shalltear.png","baal_sezan":"heroes/face/baal_sezan.png","lidica":"heroes/face/lidica.png","lilias":"heroes/face/lilias.png","milim":"heroes/face/milim.png","haste":"heroes/face/haste.png","roy_mustang":"heroes/face/roy_mustang.png","ken":"heroes/face/ken.png","ilynav":"heroes/face/ilynav.png","cecilia":"heroes/face/cecilia.png","kayron":"heroes/face/kayron.png","politis":"heroes/face/politis.png","kawerik":"heroes/face/kawerik.png","beehoo":"heroes/face/beehoo.png","kane":"heroes/face/kane.png","sol":"heroes/face/sol.png","bomb_model_kanna":"heroes/face/bomb_model_kanna.png","jack_o":"heroes/face/jack_o.png","fenris":"heroes/face/fenris.png","harsetti":"heroes/face/harsetti.png","afternoon_soak_flan":"heroes/face/afternoon_soak_flan.png","fenne":"heroes/face/fenne.png","young_senya":"heroes/face/young_senya.png","hellion_lua":"heroes/face/hellion_lua.png","bystander_hwayoung":"heroes/face/bystander_hwayoung.png","lone_wolf_peira":"heroes/face/lone_wolf_peira.png","tori":"heroes/face/tori.png","schniel":"heroes/face/schniel.png","successor_taeyou":"heroes/face/successor_taeyou.png","guard_captain_krau":"heroes/face/guard_captain_krau.png","new_kid_adin":"heroes/face/new_kid_adin.png","westwind_executioner_schuri":"heroes/face/westwind_executioner_schuri.png","victorika":"heroes/face/victorika.png","boss_arunka":"heroes/face/boss_arunka.png","rinak":"heroes/face/rinak.png","disciplinary_prefect_aria":"heroes/face/disciplinary_prefect_aria.png","robin":"heroes/face/robin.png","argent_waves_hwayoung":"heroes/face/argent_waves_hwayoung.png","witch_of_the_mere_tenebria":"heroes/face/witch_of_the_mere_tenebria.png","inheritor_amiki":"heroes/face/inheritor_amiki.png","aram":"heroes/face/aram.png","specimen_sez":"heroes/face/specimen_sez.png","sage_baal_sezan":"heroes/face/sage_baal_sezan.png","conqueror_lilias":"heroes/face/conqueror_lilias.png","lionheart_cermia":"heroes/face/lionheart_cermia.png","commander_pavel":"heroes/face/commander_pavel.png","twisted_eidolon_kayron":"heroes/face/twisted_eidolon_kayron.png","top_model_luluca":"heroes/face/top_model_luluca.png","festive_eda":"heroes/face/festive_eda.png","flan":"heroes/face/flan.png","summer_break_charlotte":"heroes/face/summer_break_charlotte.png","lilibet":"heroes/face/lilibet.png","mui":"heroes/face/mui.png","sharun":"heroes/face/sharun.png","challenger_dominiel":"heroes/face/challenger_dominiel.png","inferno_khawazu":"heroes/face/inferno_khawazu.png","lady_of_the_scales":"heroes/face/lady_of_the_scales.png","yulha":"heroes/face/yulha.png","crimson_armin":"heroes/face/crimson_armin.png","mediator_kawerik":"heroes/face/mediator_kawerik.png","wandering_prince_cidd":"heroes/face/wandering_prince_cidd.png","amid":"heroes/face/amid.png","setsuka":"heroes/face/setsuka.png","genesis_ras":"heroes/face/genesis_ras.png","wretched_rose":"heroes/face/wretched_rose.png","stark":"heroes/face/stark.png","frieren":"heroes/face/frieren.png","revna":"heroes/face/revna.png","fern":"heroes/face/fern.png","saria":"heroes/face/saria.png","school_nurse_yulha":"heroes/face/school_nurse_yulha.png","swift_flagbearer_sigret":"heroes/face/swift_flagbearer_sigret.png"};
const portraitBase = "https://raw.githubusercontent.com/tsukiyakii4uu/e7-e7-sidekick-resources/main/images/";

function HeroPortrait({hero}: {hero: Hero}) {
  const [failed,setFailed] = useState(false);
  const path = portraitPaths[hero.game_id];
  const external = hero.portrait_url && /^https:\/\/epic7tools(?:-static\.pages\.dev|\.dev)\//.test(hero.portrait_url) ? hero.portrait_url : null;
  const src = (!failed && external) || (path ? portraitBase + path : null);
  const [fallbackFailed,setFallbackFailed] = useState(false);
  return <span style={{display:"grid",placeItems:"center",width:64,height:64,borderRadius:"50%",background:"#24243b",overflow:"hidden",margin:"0 auto 8px"}}>{!fallbackFailed && src ? <img key={src} alt="" src={src} width={64} height={64} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={() => { if (external && !failed) setFailed(true); else setFallbackFailed(true); }} style={{objectFit:"cover"}} /> : <span aria-hidden="true">{hero.name.slice(0,2).toUpperCase()}</span>}</span>;
}

const gameSymbols: Record<string,string> = {"Fire":"iVBORw0KGgoAAAANSUhEUgAAABUAAAAYCAMAAAAiV0Z6AAAAYFBMVEWfMiXVYTRrKx5ZJhqYSyh0Ix0ZDQ2LQyV8QiOMLSLHLys2HRI+HRVBIxr2gT0BAADlRjLoVjTiOzDSNS3qZDfTWTKLJCGWQya2VS4vFRJJGBZ5NiGqRypYKhpoKx1yJR0APL5WAAAAIHRSTlPx/qFm3+EkoMa1/0aCOv8B///////++fX9LE3Q+mqKrckbR/QAAADpSURBVHjaXdGJjsQgCABQQNuZ2csL7d3+/18uVLOzLU0IPNTYCK5Fr4moNtDQPI3kZbjqA+235HW7rrX4lLzaptOih33an9E4M2RqOoy6zSJaqXnc6wmEuo0QZQrMq6madb6NiNAvHPLSVOfbyJz3I4ewTqqyS+YLMvPQieIhumv76AfJnLOohwncK4TA9ks1aHgPs3xaImA11USwr+ESXrQDQu8vduqRtPhnogUM+HuIupvGGOUER+mGUe7lpiLFm2Sp/pszEP8ipZhKf74FFW1afBTTXmh+FagEcMzvd5upK6VAR+ZsfwHgoB55L9StsgAAAABJRU5ErkJggg==","Ice":"iVBORw0KGgoAAAANSUhEUgAAABEAAAAYCAMAAAArvOYAAAAAYFBMVEUln9Mii7MPRF8WcKIHFh4LN1UKK0AKPmEQT3MTV3cRWoYTf8hB4v8AAAAmt/wwxv0bp/451P4hrPcMNUwVh9IORmsYZYYYmvAGHCwTV3oRbasUUW4OU4QQWooSYpIbcZPvE60QAAAAIHRSTlP/8174H2g6h7HUqP//Af//////Tv+U0f8jy/qVac771HdzvlwAAAC1SURBVHjaXZBZEoMgEAWfglFj2Bd3vf8tAxoR0x9UTdfAMA8sMo8lu0A86I6ifBjmhcJIn+ajsJvbmEIFOHkl03J1KE9/5mxR4a35NNQfLSIQJwbjIC74Go0pxA2pGAbPM4M3Q5XdCewDGi14qjkvShDNczBj+zPN02gJh7ZpZZSWofaSqn1UUUmg9cmM/rwH1bZzEwm7jUm1RN3bDqMXX+Kqb4ScyuxtpvW6s55KJdlOWNmX7byFyxSUAuGAAAAAElFTkSuQmCC","Earth":"iVBORw0KGgoAAAANSUhEUgAAABMAAAAYCAMAAAAvSTY9AAAAYFBMVEValx8YLRBRbR0qVRQuZxSTrC05lBYvTxZieiFQ0xywyTVDWBnCzTkrbxQAAACQ0Cyu0DN30CZtxiPG0TqKxytUuB1QyBwsXBQzcxZsuyQIGxUaOA8nRRI5dhZDdhlKhBu6pvo6AAAAIHRSTlPyHpxYnf3nLsj//2f/wwD//////////3LQ/g8wF7TR0OcbnO4AAADOSURBVHjaZdHrtsMQEAXgIeTW1sjEJXJ9/7csrZxozv7D+hYLG6gcxh/nFPJYgZR8vmzlbSuf4yjbplmzcdn3kUbdSwC+JntIrfWYLAYNn6PxNNdf0ojAkhl9Bc0R1zEoDNHsDObDIF6EJuzgA6ZkiSEAQfiTgSZogExJAwlQ1R4KGcLRxLssMBQ52OdtIsQdRB8inzvYALadCCzZjZ1dLSyWRZOfqrI/VVkrbp0qb90/25yr71a7rma/ttRdB/72R7Vz5yF/68Rr+t5EqTcRZBn1/nPujwAAAABJRU5ErkJggg==","Light":"iVBORw0KGgoAAAANSUhEUgAAABcAAAAYCAMAAAAmopZHAAAAYFBMVEW2jyDUtFZ2XxeLbxlsVxdhUB1zXh+HcDQvJwuiiUFNPgrgrBzfwGUAAAD+0lL6y0f7yDaqii381mhlWC3JoTBIPRRXSBomJBNTQxDuvC/nxmiReC/MmxBVRBJXSyJnVR68kA7zAAAAIHRSTlP8/tzqLGSkLib5Iv//AP////r/h/5LVhpr///3/4toV+VRf0UAAACpSURBVHjardDbDoMgDAbgAuI8TAsFUTzM93/LOZkuEW5M9l/BVwK00ByR5ZSdmwbOlRnZ45Y/753PaTQJz0oapz52w4iYifxVElGrXxeXGjdu8SxA03duFRbbPQi5dF2xeccnbfHLW8FbLfjSB2fBEVEdvt/DAUMU5Gu4JzzjtPrEw3D557AXtIv6klYpu8T9VkJ5UaTm5muZnGc9J+c8zJD9wwvBq5+/AVqKHYhdXi5JAAAAAElFTkSuQmCC","Dark":"iVBORw0KGgoAAAANSUhEUgAAABcAAAAYCAMAAAAmopZHAAAAYFBMVEVZJV4cFCFHIlBSJVqaP6A7H0Q+HkN2MXwAAAC1R7i9S8KNOZHBTsdVJFrFUMw0GDdNIlJqLG98M4JCHkhrLHArEjI8G0NEHkhUJFluLnNcKGFbJ2FlLGp3MXycQKEeDypKl/CrAAAAIHRSTlOcEjpS/Dhm0wD///z/kv8scc/xV7EUUGuq6HqQbOj/IbdckgYAAADQSURBVHjaZZHXlsMgDERJsgVpwBT3mv//y4C9JrF23nRnDmWk9J9u92VZHvdzVIUPkQhrUwuuWwWuKoIVXOtHNpgaJ7ietiobQXIXTGWM2azg2lLChqMTvP/ibGyz4B0SZ6bf5/88J6G78oF4F9T1PeseJ4ZV3z9vPmNPU8770Z7YIx9DSehVHXF01c0FU763IYphGEKq84BJIb1/wjkVnDpV2o0kFdr8Xw+B4Y/e7NXYN5N5ezFg29K/H08Ho//c43NqVgBR+Zvcu6v72pXpBfHBFnCppBmxAAAAAElFTkSuQmCC","Warrior":"iVBORw0KGgoAAAANSUhEUgAAABgAAAAYCAMAAADXqc3KAAAAYFBMVEWeoqago6cdJy1YXmRgZm2Slpo6REl3fIHJzM3Q0tSVlpq9wcMoKlZ3fIFobHN+g4d8god7gIYpMTkyPEG+wcM7QklgZ2x3fIK7v8H///8AAAD7+/vm5+i0t7rHyczV19g5ngNiAAAAIHRSTlOr3R4sYWUoZLrVOOsPqa1umeFCSaxJwy3YAQH+/e35+CMZbCsAAAEwSURBVHjabVJJksQwCANsZ++9ZwMv///lCKfTNYfh4MISloCE9B0fY4qPPR2Z6YUO16nlnNv0pVucs9GLOFUza7U1krGYlTp2YiOgtASEUjZjZu0E8DLsioyXc6xjJy5+EccjZOwpXMSJ0Iy4Rsfdic9UF3WCrA66hANny1eBlwrb3tqlOQ4xkm4+nCg5nt64Jptdqtv+pGyNa/Z6EPUOqcIgAtN5jI7jslh9ELxJtxDOU/3+BO7zQEpIJxByQy3282qDbFInIHvCUWNBPdrWFQVo4VkMrjcq8eZDcjpZi30lw2qWS+PN+wvVsivSnpulEFWPjUonBClG66gsWPvqPrSXEPZyl0HYv0boDx3HsLJayywlr4cicXMf1M4laorHr0HX0vMQYhD9E6SXoP/FLwtvKqDmlXS2AAAAAElFTkSuQmCC","Knight":"iVBORw0KGgoAAAANSUhEUgAAABcAAAAYCAMAAAAmopZHAAAAYFBMVEVeZGqTl5ykqKuTl5vMztBXX2Y+RU4bJSo2PEd9hIk2PkbFx8krMzp0en55fYF3f4J6hIh9g4ifo6i+wcMAAAD8/PzKzM7n6OnV19iytrissLKhpainq657gIWYnKAAAABckgljAAAAIHRSTlNjX9ac0yU0ISlkaUVGszteNoo40wH/+P73tHGRpa6PMAhePssAAADSSURBVHjarZLZcsMgDEW1GC/p3khILo77/39ZBZssncz0peeF0RlAwAVkA8pyZpJWt1ErdPEf65niSohsNhcupfA7ZN1n9pIEfa8wPAWMsfbIkpCZKetX+NZCOu0QDodnmX97VTOj7wc+yP/tE2yQVS590TdOWHlt53zaL3lqG/7hP+2BJ+UY7/xA8W5oHQxkt5419yCkPslbd/Uczxx5JVJbRoHZX2pQUfKWI5s699InGWE2zdjyjTnqhFCij6/jTe5INUHzNd3/BwFcljINrfwBP/0mE+Hdc9MAAAAASUVORK5CYII=","Thief":"iVBORw0KGgoAAAANSUhEUgAAABgAAAAXCAMAAAAm/38fAAAAYFBMVEWXnKCgpKdYXmZeZGokKTGWm57Z2902O0Y8SUxpcHW7vsC+wMM7REp7e4N/hIl7gIZ/hYvKys0AAAD9/f2ztrnU1tiytbjGyMtxdXvl5+ilqayQlJjHycuFio5CTVRNVVsQss3rAAAAIHRSTlPZnyFcF2zwHyKV9txSI2qrxlcA/u/31OxN/NCS2pYuMcU201oAAAD2SURBVHjaXZFZgoQwCETJYlrtWSG72/1vOSR20jp8AU+hqAC2iNnOOfYSWrI44khC/wMbvWK7A2UaoOEK9LP3yeo30IIusb3Bcu2TiR3ADZDvoE5KYAiq5tDBUCqFAjAGTtcOfrmQiPKBOPrrKN6xNAdkonwFk3rU/r6H2/KkwO8lsx+B4AVGNZCT8QkSlzCgJZh0AXKeGRzsl8TI8yz9JC8RNpbOFzRTWbqzRC5CuTql+ku1LZzXC/hcq6U+V1Wjt9WfcPCOQgQuXvGaNeMXl04VVUcuAEUA62AvVq/qvEMLU15nMEaM/EHKsr9g/JZNlZ7Ot/0DBXokc4QEi3wAAAAASUVORK5CYII=","Ranger":"iVBORw0KGgoAAAANSUhEUgAAABcAAAAYCAMAAAAmopZHAAAAYFBMVEWeoqaUmZ1aYWYYHymUmJxPU1w7REueo6bQ0tRscnh4fYNtcnh5foM1Ok57foZ+g4d8gYZ8g4fQ1NQ6Qkp/hYu8v8K/wsPGysoAAAD9/f3V19jo6eqlqazFyMpvdnukqKuiMMJ+AAAAIHRSTlPjnFkcYCUnK+WTi9ZhHStiqOBbQSr/yT8A//n8sPUskHVRpWUAAAEKSURBVHjaXdLZcsMgDAXQKwHesjbdJAjh//8yQnaSNnrwjI81WjCQMyBvEeIOAkW6eYROIomm3CBcNHtUsBCJRP0BWw2qWdfIyCzSMhDMlx1HqsZl0rIXxrVFMZ9730S17hmlRGq9tRmTD5GSPWIu9pZC94FeE/KSdaHd0D1dn5wQYyn55HWSzbdlw1JIc3AXxJUHkAlP2v65Z1vrogirX9Zs55stmUf3vrx1uYaH6+oXPLN7lrnvK+Pc+bD5oa6eqBHhtYMdvLsdivrIj2juNH27M3+Nyf1Uet8z0Zx1CkQfAChGDpPuF/+3tdomEo7jr3+E5tI9VMx/6n8ybQ56uxDHsfvAw/tNkTvkaSbYkNjEmwAAAABJRU5ErkJggg==","Mage":"iVBORw0KGgoAAAANSUhEUgAAABgAAAAWCAMAAADto6y6AAAAYFBMVEWUmZ1fZmySlpteY2YhKTDT1deWm5+9wcN8goY1P0acoKR5f4QmMDc8P0s+RERzen5rcHZ4f4R9gYZ9g4e+vsG8v8K9wMMAAAD8/Pzm5+jV19nHysyztbixtLekqKyorK+rEQM7AAAAIHRSTlOgWWcjJeLj5Vs0L4hJRC2323A31kf2rwH++/fyy++tyDaegbYAAAEPSURBVHjaTVFZosMgCAQUTdq3b6Bocv9b1q195UORYVhGkGlYcuJK3f0JfkeBEfZH1m4Z24PUMkzAFV12iKOecxmAq1ZgUlhc6PdkILl2pB5Im3hKicsOq7m4VCCYltbw3Nr7AUAmcaz5tSHyDMSK4qsq3RPFIbQWwhrJ+BnYkkIjj95qeors1xYA+UwafB8qMwNpdoKa+uaOguvrKre1t6woaMU9mtexVVuH++nnVB43qL8pfYlcTo24xnWH5WT4Ynb+vUFX0rjNCUMzNcLYr7DEjAR1OKGmu8A2vAxxfkQIU0QLk5QBVmoM3wDvH+eozAeCXOO9CC8SAI5xPZ150TIXuOzyr65HgOMAQnnYDVPPJnJKqw2TAAAAAElFTkSuQmCC","Soul Weaver":"iVBORw0KGgoAAAANSUhEUgAAABgAAAAXCAMAAAAm/38fAAAAYFBMVEWZnqGhpKhSWV5ZYWeWmp4dKCzO0NJobnR9god3fIR9hIciKzMzOEl7gIXN0dM4RUl6foN3foN9gYGHh5G6vcC6vcC9w8O9wMG8wMMAAAD8/f3U1tfHycu0t7rn6OkZJCwJKqqNAAAAIHRSTlOa2SVWZBjlq5gtZk0ez6k7p/o5MbfEK6vvAf/48/f7Gc9ycP4AAAEQSURBVHjabVHXkoQwDJNLYPv1ogTC///lOoFl9mbOL4kiJNkGXMswksndESVwYn2WMrwrSn7UZI1YMOSipyk/FYJQyVlM/7xnARfJFYlosESGdMMZPIUu/KQbtEAdWgjiEJry0AjvrXjTwnM98ur8bkhXojZC8idfa7Fj2Zweijmgz18fae4CHcdRdoKjM0lkbT30rjqhXLxkSeSwDyj5J7C3hydFMSD/qq5QeEw25WGahgOhE5Jsi6MY1e18DilofRsTcCHnlgeRTtBiHumjWb0xVlC9E81ImNqnsWCYyoGrVaCEIou1xVfRSx8/kmuQc7BqyIOn7V9jOa32kLcXKzc+CvttUU0z/iFaXW2/3gGFSSfTDdvOSAAAAABJRU5ErkJggg==","star":"iVBORw0KGgoAAAANSUhEUgAAABQAAAAYCAMAAADNlS1EAAAAYFBMVEX9zUYAAADyrjfar0eHaESlciWXdiiriTF1ViCJbYbVmzGLbEbXmzB9aFyJa0+JZ4WjeS2Gb4u3jDCacS+wkVJ7Y0d/Y0GMdI2shU30yUZ7ZlyxkC+8l0KuiUeVgpKTgJO10LynAAAAIHRSTlP+AP/y+yf//SNdXmIbGiybqyotUvtH2tMmJJBcb49coZ91AOIAAADGSURBVHjabdFZcsMgEATQbnYktHuNt/vfMgMoLltR/0A9DcNQAtmfIzlMLBlkT/Qdu64CL5e6wpwY17JW6z6vEcYsjHImigGP0kLQtEKv4ecAQB/r8aLTk9mg24KtOfX5olFnxL0gCzFVy6XnCWSY03WtkxyOIeDaeIWPKOc8tvEO2EHppDao8unbFr0om3+li4y0UT3L8Jy/R/IhY1JavQNl8zNto75ScFY7mHbQjnXv1i5yD1ELmxTW5u4PR1v/ol3ks+AvQ8cHLUPpK6IAAAAASUVORK5CYII="};
function GameSymbol({name,size=20}: {name:string;size?:number}) {
 const data=gameSymbols[name];
 return data ? <img src={"data:image/png;base64,"+data} alt={name==="star"?"Estrela":name} title={name==="star"?"Estrela":name} width={size} height={size} style={{objectFit:"contain",display:"inline-block"}}/> : null;
}
function HeroSymbols({hero}: {hero:Hero}) {
 return <span style={{display:"flex",alignItems:"center",justifyContent:"center",gap:4,marginTop:8,flexWrap:"wrap"}}>
 <GameSymbol name={hero.element ?? ""}/><GameSymbol name={hero.class ?? ""}/>
 {!!hero.rarity && <span role="img" aria-label={hero.rarity+" estrelas"} title={hero.rarity+" estrelas"} style={{display:"inline-flex",gap:0}}>{Array.from({length:hero.rarity},(_,i)=><GameSymbol key={i} name="star" size={13}/>)}</span>}
 </span>;
}

type DefenseStat = {team_key:string; heroes:string[]; source_url:string; defense_battles:number|null; hold_rate:number|null; solution_battles:number|null; solution_count:number|null; report_label:string|null; imported_at:string};
type AttackStat = {defense_key:string;attack_key:string; heroes:string[]; battles:number; wins:number; losses:number; win_rate:number; report_label:string|null};
type Tab = "defesas" | "ataques" | "elenco";

export default function Home() {
  const [defenses,setDefenses]=useState<DefenseStat[]>([]);
  const [attacks,setAttacks]=useState<AttackStat[]>([]);
  const [defenseTeam,setDefenseTeam]=useState<string[]>(["","",""]);
  const [matchTeams,setMatchTeams]=useState<DefenseStat[]>([]);
  const [statsError,setStatsError]=useState("");
  const [attackError,setAttackError]=useState("");
  const [statsLoading,setStatsLoading]=useState(true);
  const [attackLoading,setAttackLoading]=useState(false);
  const [rosterOnly,setRosterOnly]=useState(false);
  const [minBattles,setMinBattles]=useState(0);
  const [attackSort,setAttackSort]=useState("rate");
  useEffect(()=>{
    if(!supabase){setStatsError("Banco não configurado.");setStatsLoading(false);return;}
    const client=supabase;
    let cancelled=false;
    async function load(){
      const all:DefenseStat[]=[];
      for(let offset=0;;offset+=500){
        const {data,error}=await client.from("e7gw_defense_stats").select("*").order("team_key").range(offset,offset+499);
        if(cancelled)return;
        if(error){setStatsError(error.message);setStatsLoading(false);return;}
        all.push(...(data??[]));
        if(!data||data.length<500)break;
      }
      setDefenses(all);setStatsLoading(false);
    }
    void load();return ()=>{cancelled=true;};
  },[]);
  useEffect(()=>{
    setAttacks([]);setMatchTeams([]);setAttackError("");setAttackLoading(false);
    if(!supabase||defenseTeam.some(h=>!h)||new Set(defenseTeam).size!==3)return;
    const client=supabase;
    let cancelled=false;setAttackLoading(true);
    const norm=(h:string)=>h.trim().toLowerCase();
    const chosen=new Set(defenseTeam.map(norm));
    const matches=defenses.map(d=>({d,count:d.heroes.filter(h=>chosen.has(norm(h))).length}));
    async function load(){
      for(const count of [3,2]){
        const teams=matches.filter(m=>m.count===count).map(m=>m.d);
        const all:AttackStat[]=[];
        for(const d of teams){
          for(let offset=0;;offset+=500){
            const {data,error}=await client.from("e7gw_attack_stats").select("*").eq("defense_key",d.team_key).order("attack_key").range(offset,offset+499);
            if(cancelled)return;
            if(error){setAttackError(error.message);setAttackLoading(false);return;}
            all.push(...(data??[]));
            if(!data||data.length<500)break;
          }
        }
        if(all.length){setAttacks(all);setMatchTeams(teams);setAttackLoading(false);return;}
      }
      setAttackLoading(false);
    }
    void load();return ()=>{cancelled=true;};
  },[defenseTeam,defenses]);
  const [heroes, setHeroes] = useState<Hero[]>([]);
  const [catalogStatus, setCatalogStatus] = useState("Carregando catálogo...");
  const [element, setElement] = useState("");
  const [rarity, setRarity] = useState("");
  const [heroClass, setHeroClass] = useState("");
  const [onlyOwned, setOnlyOwned] = useState(false);
  const [tab, setTab] = useState<Tab>("defesas");
  const [query, setQuery] = useState("");
  const [owned, setOwned] = useState("");
  const [showSubmit, setShowSubmit] = useState(false);
  const [submission, setSubmission] = useState("");
  const [email, setEmail] = useState("");
  const [userId, setUserId] = useState<string | null>(null);
  const [authMessage, setAuthMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [dbStatus, setDbStatus] = useState<"checking" | "connected" | "schema_missing" | "not_configured">("checking");

  useEffect(() => {
    const saved = window.localStorage.getItem("e7-celestia-roster");
    if (saved) setOwned(saved);
    if (!supabaseConfigured || !supabase) { setDbStatus("not_configured"); return; }
    const client = supabase;
    client.from("heroes").select("*").eq("is_active", true).order("name").then(({data,error}) => {
      if (error) setCatalogStatus("Não foi possível carregar o catálogo.");
      else { setHeroes(data ?? []); setCatalogStatus(data?.length ? "" : "Catálogo aguardando importação de heróis."); }
    });
    client.auth.getSession().then(async ({ data }) => {
      const currentUser = data.session?.user;
      if (currentUser) {
        setUserId(currentUser.id);
        const { data: rows, error } = await client.from("user_roster_entries").select("hero_name").eq("user_id", currentUser.id);
        if (!error && rows) setOwned(rows.map(row => row.hero_name).join("\n"));
      }
    });
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserId(session?.user.id ?? null);
    });
    supabase.from("heroes").select("id", { count: "exact", head: true })
      .then(({ error }) => setDbStatus(error ? "schema_missing" : "connected"));
    return () => authListener.subscription.unsubscribe();
  }, []);

  async function sendMagicLink() {
    if (!supabase || !email.trim()) { setAuthMessage("Informe seu e-mail."); return; }
    setBusy(true);
    try {
      const { error } = await supabase.auth.signInWithOtp({ email: email.trim(), options: { emailRedirectTo: window.location.origin } });
      setAuthMessage(error ? error.message : "Confira seu e-mail para entrar.");
    } finally { setBusy(false); }
  }

  async function saveRoster() {
    const names = [...new Set(owned.split(/[\n,;]+/).map(x => x.trim()).filter(Boolean))];
    window.localStorage.setItem("e7-celestia-roster", names.join("\n"));
    if (!supabase || !userId) { setAuthMessage("Elenco salvo neste dispositivo."); return; }
    setBusy(true);
    try {
      const { error } = names.length ? await supabase.from("user_roster_entries").upsert(names.map(hero_name => ({user_id: userId, hero_name})), {onConflict: "user_id,hero_name"}) : { error: null };
      if (error) { setAuthMessage(error.message); return; }
      const { data, error: readError } = await supabase.from("user_roster_entries").select("hero_name").eq("user_id", userId);
      if (readError) { setAuthMessage(readError.message); return; }
      const removed = (data ?? []).map(row => row.hero_name).filter(name => !names.includes(name));
      if (removed.length) {
        const { error: deleteError } = await supabase.from("user_roster_entries").delete().eq("user_id", userId).in("hero_name", removed);
        if (deleteError) { setAuthMessage(deleteError.message); return; }
      }
      setAuthMessage("Elenco sincronizado.");
    } finally { setBusy(false); }
  }

  const ownedCount = useMemo(() => owned.split(/[\n,;]+/).map(x => x.trim()).filter(Boolean).length, [owned]);

  const selected = new Set(owned.split(/[\n,;]+/).map(x => x.trim()).filter(Boolean));
  const visibleHeroes = heroes.filter(h => (!element || h.element === element) && (!heroClass || h.class === heroClass) && (!rarity || String(h.rarity) === rarity) && (!onlyOwned || selected.has(h.name)) && h.name.toLowerCase().includes(query.toLowerCase()));
  function changeSelection(names: string[], add: boolean) {
    setOwned(previous => {
      const next = new Set(previous.split(/[\n,;]+/).map(x => x.trim()).filter(Boolean));
      names.forEach(name => add ? next.add(name) : next.delete(name));
      return [...next].join("\n");
    });
  }

  return (
    <main className="shell">
      <header className="topbar">
        <div className="brand"><div className="brand-mark">✧</div><div>E7 CELESTIA<small>GUILD WAR INTELLIGENCE</small></div></div>
        <nav className="nav" aria-label="Navegação principal">
          <button className={tab === "defesas" ? "active" : ""} onClick={() => setTab("defesas")}>Defesas</button>
          <button className={tab === "ataques" ? "active" : ""} onClick={() => setTab("ataques")}>Ataques</button>
          <button className={tab === "elenco" ? "active" : ""} onClick={() => setTab("elenco")}>Meu elenco</button>
        </nav>
        <div className="status">{dbStatus === "connected" ? "● Banco conectado" : dbStatus === "schema_missing" ? "● Banco: falta aplicar SQL" : dbStatus === "not_configured" ? "● Configuração pendente" : "● Conectando..."}</div>
      </header>

      <section className="hero">
        <div className="eyebrow">✦ Estratégia • Dados • Comunidade</div>
        <h1>Domine a <span>Guild War.</span><br/>Jogue com inteligência.</h1>
        <p>Encontre as defesas mais usadas, descubra ataques eficientes e filtre estratégias pelos heróis que você realmente tem. A inteligência coletiva da comunidade, organizada em um só lugar.</p>
      </section>

      <div className="stats">
        <div className="stat"><label>Defesas catalogadas</label><strong>{statsLoading||statsError?"—":defenses.length}</strong><span>Defesas importadas</span></div>
        <div className="stat"><label>Estratégias de ataque</label><strong>—</strong><span>Sem estatísticas inventadas</span></div>
        <div className="stat"><label>Última atualização</label><strong>—</strong><span>Coleta automática será configurada</span></div>
      </div>

      <section className="panel" style={{padding:18,marginBottom:24,display:"flex",gap:12,alignItems:"center",flexWrap:"wrap"}}>
        <div style={{flex:"1 1 220px"}}><strong style={{fontSize:13}}>Conta Celestia</strong><p style={{color:"var(--muted)",fontSize:12,margin:"5px 0 0"}}>{userId ? "Sessão autenticada — seu elenco pode ser sincronizado." : "Entre por link enviado ao seu e-mail para guardar seu elenco na nuvem."}</p></div>
        {!userId ? <><input className="search" style={{flex:"1 1 220px"}} type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="seu@email.com" aria-label="Seu e-mail" /><button className="secondary" disabled={busy || !supabaseConfigured} onClick={sendMagicLink}>{busy ? "Enviando..." : "Entrar por e-mail"}</button></> : <button className="secondary" onClick={async () => { await supabase?.auth.signOut(); setUserId(null); setAuthMessage("Você saiu da sua conta."); }}>Sair</button>}
        {authMessage && <p style={{width:"100%",color:"var(--cyan)",fontSize:12,margin:0}}>{authMessage}</p>}
      </section>

      <div className="toolbar">
        <input className="search" value={query} onChange={e => setQuery(e.target.value)} placeholder={tab === "elenco" ? "Buscar herói no seu elenco..." : "Buscar herói ou composição..."} aria-label="Buscar" />
        <button className="primary" onClick={() => setShowSubmit(true)}>＋ Enviar estratégia</button>
      </div>

      {tab === "defesas" && <>
        <div className="section-head"><div><h2>Meta de defesas</h2><p>Fonte: E7GW. Batalhas de defesa e de soluções são indicadores distintos.</p></div></div>
        {statsLoading ? <p>Carregando defesas...</p> : statsError ? <p role="alert">{statsError}</p> : !defenses.length ? <div className="empty"><h3>Aguardando importação de dados</h3><p>O banco ainda não contém estatísticas de defesa.</p></div> : <>
        {defenses.filter(d=>d.heroes.join(" ").toLowerCase().includes(query.toLowerCase())).sort((a,b)=>(b.defense_battles??-1)-(a.defense_battles??-1)||(b.solution_battles??0)-(a.solution_battles??0)).map(d=><div className="panel" key={d.team_key} style={{padding:16,marginBottom:10}}>
          <strong>{d.heroes.join(" / ")}</strong>
          <p>Batalhas de defesa: {d.defense_battles?.toLocaleString("pt-BR")??"—"} · Hold rate: {d.hold_rate==null?"—":d.hold_rate+"%"} · Batalhas de soluções: {d.solution_battles?.toLocaleString("pt-BR")??"—"}</p>
          <button className="secondary" onClick={()=>{setDefenseTeam(d.heroes);setQuery("");setTab("ataques");}}>Ver counters</button>
          <small style={{marginLeft:12}}>{d.report_label??"Data do relatório não informada"}</small>
        </div>)}</>}
      </>}
      {tab === "ataques" && <>
        <div className="section-head"><div><h2>Attack Finder</h2><p>Compare ataques registrados e filtre pelo seu elenco.</p></div></div>
        <div className="panel" style={{padding:16,marginBottom:12,display:"flex",gap:12,flexWrap:"wrap"}}>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(150px,1fr))",gap:12,width:"100%"}}>
            {defenseTeam.map((name,i)=><div key={i} style={{textAlign:"center",display:"flex",flexDirection:"column",alignItems:"center",gap:8}}>
              <strong>Herói {i+1}</strong>
              {heroes.find(h=>h.name===name)&&<HeroPortrait hero={heroes.find(h=>h.name===name)!}/>}
              <select className="search" style={{width:"100%"}} aria-label={"Herói inimigo "+(i+1)} value={name} onChange={e=>setDefenseTeam(prev=>prev.map((h,j)=>j===i?e.target.value:h))}>
                <option value="">Selecione um herói</option>
                {name&&!heroes.some(h=>h.name===name)&&<option value={name}>{name}</option>}
                {heroes.map(h=><option key={h.id} value={h.name} disabled={defenseTeam.some((n,j)=>j!==i&&n===h.name)}>{h.name}</option>)}
              </select>
            </div>)}
          </div>
          <button className="secondary" onClick={()=>setDefenseTeam(["","",""])}>Limpar defesa</button>
          <label><input type="checkbox" checked={rosterOnly} onChange={e=>setRosterOnly(e.target.checked)}/> Apenas meu elenco</label>
          <label>Mínimo de batalhas <input type="number" min={0} value={minBattles} onChange={e=>setMinBattles(Math.max(0,Number(e.target.value)||0))}/></label>
          <select aria-label="Ordenar ataques" value={attackSort} onChange={e=>setAttackSort(e.target.value)}><option value="rate">Taxa de vitória</option><option value="volume">Batalhas</option></select>
        </div>
        {attackLoading?<p>Carregando counters...</p>:attackError?<p role="alert">{attackError}</p>:defenseTeam.some(h=>!h)?<p>Selecione três heróis para começar.</p>:!attacks.length?<p>Nenhum counter importado para esta defesa.</p>:<>
        {attacks.filter(a=>a.battles>=minBattles&&(!rosterOnly||a.heroes.every(h=>selected.has(h)))&&a.heroes.join(" ").toLowerCase().includes(query.toLowerCase())).sort((a,b)=>attackSort==="volume"?b.battles-a.battles:b.win_rate-a.win_rate||b.battles-a.battles).map(a=><div className="panel" key={a.defense_key+":"+a.attack_key} style={{padding:16,marginBottom:10}}><p><strong>{matchTeams.find(d=>d.team_key===a.defense_key)?.heroes.filter(h=>defenseTeam.some(n=>n.toLowerCase()===h.toLowerCase())).length}/3 — Defesa registrada:</strong> {matchTeams.find(d=>d.team_key===a.defense_key)?.heroes.join(" / ")}</p><strong>{a.heroes.join(" / ")}</strong><p>Win rate: {a.win_rate}% · {a.battles} batalhas · {a.wins} vitórias · {a.losses} derrotas</p><small>{a.heroes.every(h=>selected.has(h))?"Elenco completo":"Faltam heróis no elenco"} · {a.report_label??"Data não informada"}</small></div>)}
        { !attacks.some(a=>a.battles>=minBattles&&(!rosterOnly||a.heroes.every(h=>selected.has(h)))&&a.heroes.join(" ").toLowerCase().includes(query.toLowerCase()))&&<p>Nenhum ataque corresponde aos filtros.</p>}
        </>}
      </>}

      {tab === "elenco" && <>
        <div className="section-head"><div><h2>Meu elenco</h2><p>Registre os heróis que possui para personalizar as recomendações de ataque.</p></div><span style={{color:"var(--cyan)",fontSize:12}}>{ownedCount} herói(s) registrados</span></div>
        <div className="panel" style={{padding:22}}>
          <div style={{display:"flex",gap:10,flexWrap:"wrap",marginBottom:16}}>
            <select aria-label="Elemento" className="search" value={element} onChange={e => setElement(e.target.value)}><option value="">Todos os elementos</option>{[...new Set(heroes.map(h => h.element).filter(Boolean))].map(v => <option key={v} value={v ?? ""}>{v}</option>)}</select>
            <select aria-label="Classe" className="search" value={heroClass} onChange={e => setHeroClass(e.target.value)}><option value="">Todas as classes</option>{[...new Set(heroes.map(h => h.class).filter(Boolean))].map(v => <option key={v} value={v ?? ""}>{v}</option>)}</select>
            <select aria-label="Raridade" className="search" value={rarity} onChange={e => setRarity(e.target.value)}><option value="">Todas as raridades</option>{[5,4,3].map(v => <option key={v} value={v}>{v} estrelas</option>)}</select>
            <label><input type="checkbox" checked={onlyOwned} onChange={e => setOnlyOwned(e.target.checked)} /> Apenas meus heróis</label>
          </div>
          <p role="status">{catalogStatus || visibleHeroes.length + " heróis encontrados"}</p>
          <div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:12}}>
            <button className="secondary" disabled={!visibleHeroes.length} onClick={() => changeSelection(visibleHeroes.map(h => h.name),true)}>Marcar filtrados</button>
            <button className="secondary" disabled={!visibleHeroes.length} onClick={() => changeSelection(visibleHeroes.map(h => h.name),false)}>Desmarcar filtrados</button>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(145px,1fr))",gap:10,marginBottom:20}}>
            {visibleHeroes.map(h => <button key={h.id} aria-pressed={selected.has(h.name)} onClick={() => changeSelection([h.name],!selected.has(h.name))} className={selected.has(h.name)?"primary":"secondary"} style={{minHeight:150,textAlign:"center",padding:12,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"space-between",gap:8}}><HeroPortrait hero={h}/><strong style={{display:"flex",alignItems:"center",justifyContent:"center",minHeight:44,width:"100%",lineHeight:1.2,overflowWrap:"anywhere"}}>{selected.has(h.name)?"✓ ":""}{h.name}</strong><HeroSymbols hero={h}/></button>)}
          </div>
          <p style={{fontSize:11,color:"var(--muted)"}}>Retratos: Epic Seven / Smilegate; referências via <a href="https://github.com/tsukiyakii4uu/e7-e7-sidekick-resources" target="_blank" rel="noreferrer">E7 Sidekick</a>.</p>
          <label htmlFor="roster" style={{display:"block",fontSize:13,marginBottom:10}}>Seus heróis (edição manual alternativa)</label>
          <textarea id="roster" className="search" style={{width:"100%",minHeight:150,resize:"vertical"}} value={owned} onChange={e => setOwned(e.target.value)} placeholder={"Um herói por linha ou separados por vírgula.\nEx.: Arowell\nAdin\nRavi"} />
          <p style={{color:"var(--muted)",fontSize:12,lineHeight:1.6}}>Salve seu elenco neste dispositivo ou entre na sua conta para sincronizar com a nuvem.</p>
          <button className="primary" disabled={busy} onClick={saveRoster}>{busy ? "Salvando..." : userId ? "Salvar e sincronizar elenco" : "Salvar elenco neste dispositivo"}</button>
        </div>
      </>}

      <div className="notice"><strong>Transparência dos dados:</strong> E7 Celestia não exibirá win rates ou rankings sem amostra real. As estatísticas serão acompanhadas por volume de batalhas e data da coleta, para evitar conclusões enganosas.</div>

      <footer className="footer"><span>© 2026 E7 Celestia • Projeto independente de comunidade.</span><span>Epic Seven é propriedade de Smilegate. Este projeto não é afiliado à Smilegate.</span></footer>

      {showSubmit && <div className="modal-backdrop" role="presentation" onMouseDown={e => {if(e.target === e.currentTarget) setShowSubmit(false);}}>
        <section className="modal" role="dialog" aria-modal="true" aria-labelledby="submit-title">
          <h2 id="submit-title">Contribuir com estratégia</h2>
          <p>O formulário de envio está em preparação. Por enquanto, descreva sua sugestão; ela servirá para definir os campos e validações da contribuição comunitária.</p>
          <textarea value={submission} onChange={e => setSubmission(e.target.value)} placeholder="Defesa enfrentada, heróis usados no ataque, resultado e observações..." />
          <div className="modal-actions"><button className="secondary" onClick={() => setShowSubmit(false)}>Fechar</button><button className="primary" onClick={() => {setSubmission("");setShowSubmit(false);}}>Entendi</button></div>
        </section>
      </div>}
    </main>
  );
}