import { Feather, Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Alert,
  Animated,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useProgram, type LMSSession } from "@/context/ProgramContext";
import { ConfettiBurst } from "@/components/ConfettiBurst";

type DetailSection = "about" | "curriculum" | "coach" | "reviews" | "content";

function StarRating({ rating, size = 13 }: { rating: number; size?: number }) {
  return (
    <View style={{ flexDirection: "row", gap: 2 }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Ionicons key={i} name={i <= Math.round(rating) ? "star" : "star-outline"} size={size} color="#F59E0B" />
      ))}
    </View>
  );
}

function ReviewCard({ name, rating, text, date }: { name: string; rating: number; text: string; date: string }) {
  const colors = useColors();
  return (
    <View style={[styles.reviewCard, { backgroundColor: colors.muted, borderColor: colors.border }]}>
      <View style={styles.reviewHeader}>
        <View style={[styles.reviewAvatar, { backgroundColor: colors.primary + "33" }]}>
          <Text style={[styles.reviewAvatarText, { color: colors.primary }]}>{name[0]}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.reviewName, { color: colors.foreground }]}>{name}</Text>
          <View style={styles.reviewRatingRow}>
            <StarRating rating={rating} />
            <Text style={[styles.reviewDate, { color: colors.mutedForeground }]}>{date}</Text>
          </View>
        </View>
      </View>
      <Text style={[styles.reviewText, { color: colors.foreground }]}>{text}</Text>
    </View>
  );
}

// ─── LMS Session Card ─────────────────────────────────────────────────────────
function LMSSessionCard({
  session,
  programGradientStart,
  programGradientEnd,
  isUnlocked,
  isWatched,
  onWatch,
}: {
  session: LMSSession;
  programGradientStart: string;
  programGradientEnd: string;
  isUnlocked: boolean;
  isWatched: boolean;
  onWatch: (id: string) => void;
}) {
  const colors = useColors();
  const [expanded, setExpanded] = useState(false);
  const expandAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const toggleExpand = () => {
    if (!isUnlocked) return;
    const toValue = expanded ? 0 : 1;
    Animated.spring(expandAnim, { toValue, useNativeDriver: false, speed: 20, bounciness: 0 }).start();
    setExpanded(!expanded);
  };

  const pressIn = () => {
    if (!isUnlocked) return;
    Animated.spring(scaleAnim, { toValue: 0.97, useNativeDriver: true, speed: 30 }).start();
  };
  const pressOut = () => {
    Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, speed: 30 }).start();
  };

  const handleWatchTap = () => {
    onWatch(session.id);
    Alert.alert("Opening Recording", `Playing "${session.title}" — ${session.recording?.durationMins} min`);
  };

  const scheduledDate = new Date(session.scheduledTs);
  const formattedDate = scheduledDate.toLocaleDateString("en-IN", {
    weekday: "short", day: "numeric", month: "short", year: "numeric",
  });
  const formattedTime = scheduledDate.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });

  const typeColor =
    session.type === "Live Session" ? "#3B82F6"
      : session.type === "Q&A" ? "#8B5CF6"
        : session.type === "Workshop" ? "#14B8A6"
          : "#F97316";

  const statusColor = !isUnlocked ? colors.mutedForeground : isWatched ? "#22C55E" : colors.primary;
  const statusLabel = !isUnlocked ? "Locked" : isWatched ? "Watched" : "Available";
  const statusIcon = !isUnlocked ? "lock" : isWatched ? "check-circle" : "play-circle";

  const contentOpacity = expandAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });
  const contentMaxHeight = expandAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 500] });

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <Pressable
        onPressIn={pressIn}
        onPressOut={pressOut}
        onPress={toggleExpand}
        style={[
          styles.lmsCard,
          {
            backgroundColor: colors.card,
            borderColor: expanded ? programGradientStart + "60" : colors.border,
            opacity: isUnlocked ? 1 : 0.65,
          },
        ]}
      >
        {/* left accent bar */}
        <View style={[styles.lmsAccentBar, { backgroundColor: isUnlocked ? programGradientStart : colors.muted }]} />

        <View style={styles.lmsCardInner}>
          {/* Header row */}
          <View style={styles.lmsCardHeader}>
            <View style={styles.lmsCardHeaderLeft}>
              <View style={styles.lmsCardBadgeRow}>
                <View style={[styles.weekBadge, { backgroundColor: programGradientStart + "20" }]}>
                  <Text style={[styles.weekBadgeText, { color: programGradientStart }]}>{session.weekLabel}</Text>
                </View>
                <View style={[styles.typeBadge, { backgroundColor: typeColor + "18" }]}>
                  <Text style={[styles.typeBadgeText, { color: typeColor }]}>{session.type}</Text>
                </View>
              </View>
              <Text style={[styles.lmsSessionTitle, { color: isUnlocked ? colors.foreground : colors.mutedForeground }]}>
                {session.title}
              </Text>
              <View style={styles.lmsMetaRow}>
                <Feather name="calendar" size={11} color={colors.mutedForeground} />
                <Text style={[styles.lmsMetaText, { color: colors.mutedForeground }]}>
                  {formattedDate}  ·  {formattedTime} IST
                </Text>
              </View>
              <View style={styles.lmsMetaRow}>
                <Feather name="clock" size={11} color={colors.mutedForeground} />
                <Text style={[styles.lmsMetaText, { color: colors.mutedForeground }]}>
                  {session.durationMins} min
                  {session.recording ? `  ·  Recording: ${session.recording.durationMins} min` : ""}
                </Text>
              </View>
            </View>

            <View style={styles.lmsCardHeaderRight}>
              {isUnlocked ? (
                <View style={[styles.statusPill, { backgroundColor: statusColor + "18" }]}>
                  <Feather name={statusIcon as any} size={12} color={statusColor} />
                  <Text style={[styles.statusPillText, { color: statusColor }]}>{statusLabel}</Text>
                </View>
              ) : (
                <View style={[styles.lockCircle, { backgroundColor: colors.muted }]}>
                  <Feather name="lock" size={16} color={colors.mutedForeground} />
                </View>
              )}
              {isUnlocked && (
                <Feather
                  name={expanded ? "chevron-up" : "chevron-down"}
                  size={16}
                  color={colors.mutedForeground}
                  style={{ marginTop: 8 }}
                />
              )}
            </View>
          </View>

          {/* Locked hint */}
          {!isUnlocked && (
            <View style={[styles.lockedHint, { backgroundColor: colors.muted }]}>
              <Feather name="lock" size={12} color={colors.mutedForeground} />
              <Text style={[styles.lockedHintText, { color: colors.mutedForeground }]}>
                Content unlocks after the live session ends on {formattedDate}
              </Text>
            </View>
          )}

          {/* Expandable Content */}
          {isUnlocked && (
            <Animated.View style={{ maxHeight: contentMaxHeight, overflow: "hidden", opacity: contentOpacity }}>
              <View style={styles.lmsExpandedContent}>
                {/* Video Player UI */}
                {session.recording && (
                  <Pressable onPress={handleWatchTap} style={styles.videoPlayerWrapper}>
                    <LinearGradient
                      colors={session.recording.thumbnailGradient}
                      start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                      style={styles.videoThumbnail}
                    >
                      {/* Play button */}
                      <View style={styles.playButtonOuter}>
                        <View style={styles.playButtonInner}>
                          <Feather name="play" size={22} color="#fff" style={{ marginLeft: 3 }} />
                        </View>
                      </View>
                      {/* Duration badge */}
                      <View style={styles.durationBadge}>
                        <Feather name="film" size={10} color="#fff" />
                        <Text style={styles.durationBadgeText}>{session.recording.durationMins} min</Text>
                      </View>
                      {/* Watched overlay */}
                      {isWatched && (
                        <View style={styles.watchedOverlay}>
                          <View style={styles.watchedBadge}>
                            <Feather name="check" size={10} color="#fff" />
                            <Text style={styles.watchedBadgeText}>Watched</Text>
                          </View>
                        </View>
                      )}
                    </LinearGradient>
                    <View style={styles.videoMeta}>
                      <Text style={[styles.videoTitle, { color: colors.foreground }]}>
                        Session Recording — {session.title}
                      </Text>
                      <Text style={[styles.videoSubtitle, { color: colors.mutedForeground }]}>
                        {session.recording.durationMins} min  ·  Tap to {isWatched ? "rewatch" : "watch"}
                      </Text>
                    </View>
                  </Pressable>
                )}

                {/* Session Notes */}
                {session.notes && (
                  <View style={[styles.notesCard, { backgroundColor: colors.muted, borderColor: colors.border }]}>
                    <View style={styles.notesTitleRow}>
                      <View style={[styles.notesIcon, { backgroundColor: programGradientStart + "22" }]}>
                        <Feather name="file-text" size={14} color={programGradientStart} />
                      </View>
                      <Text style={[styles.notesTitle, { color: colors.foreground }]}>Session Notes</Text>
                    </View>

                    <Text style={[styles.notesSummary, { color: colors.foreground }]}>{session.notes.summary}</Text>

                    <View style={[styles.keyPointsSection, { borderTopColor: colors.border }]}>
                      <Text style={[styles.keyPointsLabel, { color: colors.mutedForeground }]}>KEY TAKEAWAYS</Text>
                      {session.notes.keyPoints.map((point, i) => (
                        <View key={i} style={styles.keyPointRow}>
                          <View style={[styles.keyPointDot, { backgroundColor: programGradientStart }]} />
                          <Text style={[styles.keyPointText, { color: colors.foreground }]}>{point}</Text>
                        </View>
                      ))}
                    </View>

                    {session.notes.attachments.length > 0 && (
                      <View style={[styles.attachmentsSection, { borderTopColor: colors.border }]}>
                        <Text style={[styles.keyPointsLabel, { color: colors.mutedForeground }]}>MATERIALS</Text>
                        {session.notes.attachments.map((att, i) => (
                          <TouchableOpacity
                            key={i}
                            style={[styles.attachmentRow, { backgroundColor: colors.card, borderColor: colors.border }]}
                            onPress={() => Alert.alert("Download", `Downloading ${att.name}...`)}
                          >
                            <View style={[styles.attachmentIcon, { backgroundColor: programGradientStart + "18" }]}>
                              <Feather name="download" size={13} color={programGradientStart} />
                            </View>
                            <View style={{ flex: 1 }}>
                              <Text style={[styles.attachmentName, { color: colors.foreground }]} numberOfLines={1}>{att.name}</Text>
                              <Text style={[styles.attachmentSize, { color: colors.mutedForeground }]}>{att.size}</Text>
                            </View>
                            <Feather name="chevron-right" size={14} color={colors.mutedForeground} />
                          </TouchableOpacity>
                        ))}
                      </View>
                    )}
                  </View>
                )}
              </View>
            </Animated.View>
          )}
        </View>
      </Pressable>
    </Animated.View>
  );
}

// ─── LMS Content Tab ──────────────────────────────────────────────────────────
function LMSContentTab({ programId, gradientStart, gradientEnd }: { programId: string; gradientStart: string; gradientEnd: string }) {
  const colors = useColors();
  const { getLMSSessionsForProgram, isLMSUnlocked, watchedSessions, markSessionWatched } = useProgram();
  const sessions = getLMSSessionsForProgram(programId);

  const unlockedCount = sessions.filter(isLMSUnlocked).length;
  const watchedCount = sessions.filter((s) => watchedSessions.has(s.id)).length;
  const totalCount = sessions.length;

  const progressPct = totalCount > 0 ? Math.round((watchedCount / totalCount) * 100) : 0;
  const progressAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(progressAnim, { toValue: progressPct, duration: 900, useNativeDriver: false, delay: 300 }).start();
  }, [progressPct]);

  const progressWidth = progressAnim.interpolate({ inputRange: [0, 100], outputRange: ["0%", "100%"] });

  return (
    <View style={{ gap: 16 }}>
      {/* Stats overview */}
      <View style={[styles.lmsOverview, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <LinearGradient
          colors={[gradientStart + "18", gradientEnd + "08"]}
          start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFillObject}
        />
        <View style={styles.lmsOverviewHeader}>
          <View>
            <Text style={[styles.lmsOverviewTitle, { color: colors.foreground }]}>Course Content</Text>
            <Text style={[styles.lmsOverviewSub, { color: colors.mutedForeground }]}>
              {unlockedCount} of {totalCount} sessions unlocked
            </Text>
          </View>
          <View style={[styles.lmsCompletionCircle, { borderColor: gradientStart + "40" }]}>
            <Text style={[styles.lmsCompletionPct, { color: gradientStart }]}>{progressPct}%</Text>
            <Text style={[styles.lmsCompletionLabel, { color: colors.mutedForeground }]}>done</Text>
          </View>
        </View>
        {/* Progress bar */}
        <View style={[styles.lmsProgressTrack, { backgroundColor: colors.muted }]}>
          <Animated.View style={[styles.lmsProgressFill, { width: progressWidth, backgroundColor: gradientStart }]} />
        </View>
        {/* Quick stats */}
        <View style={styles.lmsQuickStats}>
          <View style={styles.lmsQuickStat}>
            <Feather name="play-circle" size={13} color={colors.primary} />
            <Text style={[styles.lmsQuickStatText, { color: colors.mutedForeground }]}>
              <Text style={{ fontWeight: "700", color: colors.foreground }}>{unlockedCount}</Text> unlocked
            </Text>
          </View>
          <View style={styles.lmsQuickStat}>
            <Feather name="check-circle" size={13} color="#22C55E" />
            <Text style={[styles.lmsQuickStatText, { color: colors.mutedForeground }]}>
              <Text style={{ fontWeight: "700", color: colors.foreground }}>{watchedCount}</Text> watched
            </Text>
          </View>
          <View style={styles.lmsQuickStat}>
            <Feather name="lock" size={13} color={colors.mutedForeground} />
            <Text style={[styles.lmsQuickStatText, { color: colors.mutedForeground }]}>
              <Text style={{ fontWeight: "700", color: colors.foreground }}>{totalCount - unlockedCount}</Text> upcoming
            </Text>
          </View>
        </View>
      </View>

      {/* Unlock notice */}
      {totalCount - unlockedCount > 0 && (
        <View style={[styles.unlockNotice, { backgroundColor: "#F59E0B18", borderColor: "#F59E0B40" }]}>
          <Feather name="info" size={13} color="#F59E0B" />
          <Text style={[styles.unlockNoticeText, { color: "#B45309" }]}>
            Recordings and notes unlock automatically once each live session ends.
          </Text>
        </View>
      )}

      {/* Session list */}
      {sessions.map((session, index) => (
        <View key={session.id}>
          {/* Timeline connector */}
          {index < sessions.length - 1 && (
            <View style={[styles.timelineConnector, { backgroundColor: isLMSUnlocked(session) ? gradientStart + "40" : colors.border }]} />
          )}
          <LMSSessionCard
            session={session}
            programGradientStart={gradientStart}
            programGradientEnd={gradientEnd}
            isUnlocked={isLMSUnlocked(session)}
            isWatched={watchedSessions.has(session.id)}
            onWatch={markSessionWatched}
          />
        </View>
      ))}

      {sessions.length === 0 && (
        <View style={[styles.emptyLMS, { backgroundColor: colors.muted, borderColor: colors.border }]}>
          <Feather name="video-off" size={28} color={colors.mutedForeground} />
          <Text style={[styles.emptyLMSText, { color: colors.mutedForeground }]}>
            Course content will appear here once sessions are scheduled.
          </Text>
        </View>
      )}
    </View>
  );
}

export default function ProgramDetailScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id, tab } = useLocalSearchParams<{ id: string; tab?: string }>();
  const { programs, isEnrolled, getEnrollment, enrollProgram } = useProgram();

  const program = programs.find((p) => p.id === id);
  const enrolled = isEnrolled(id ?? "");
  const enrollment = getEnrollment(id ?? "");

  // If navigated with ?tab=content, start on content tab if enrolled
  const initialSection: DetailSection = tab === "content" && enrolled ? "content" : "about";
  const [section, setSection] = useState<DetailSection>(initialSection);
  const [showConsentModal, setShowConsentModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [payProcessing, setPayProcessing] = useState(false);
  const [paySuccess, setPaySuccess] = useState(false);
  const [confettiTrigger, setConfettiTrigger] = useState(0);
  const successOpacity = useRef(new Animated.Value(0)).current;

  if (!program) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, alignItems: "center", justifyContent: "center" }]}>
        <Text style={{ color: colors.mutedForeground }}>Program not found</Text>
      </View>
    );
  }

  const programStart = new Date();
  programStart.setDate(programStart.getDate() + 7);
  const programEnd = new Date(programStart);
  programEnd.setDate(programStart.getDate() + program.durationWeeks * 7);
  const formatDate = (d: Date) => d.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

  function handleEnrollTap() { setShowConsentModal(true); }
  function handleConsentConfirm() {
    setShowConsentModal(false);
    if (!program) return;
    if (program.price === 0) triggerSuccess();
    else setShowPaymentModal(true);
  }
  function handlePayNow() {
    setPayProcessing(true);
    setTimeout(() => {
      setPayProcessing(false);
      setShowPaymentModal(false);
      triggerSuccess();
    }, 1800);
  }
  function triggerSuccess() {
    enrollProgram(program!.id);
    setPaySuccess(true);
    setConfettiTrigger((t) => t + 1);
    Animated.timing(successOpacity, { toValue: 1, duration: 350, useNativeDriver: true }).start();
    setTimeout(() => {
      Animated.timing(successOpacity, { toValue: 0, duration: 350, useNativeDriver: true }).start(() => {
        setPaySuccess(false);
        setSection("content");
      });
    }, 2800);
  }

  const SECTIONS: { key: DetailSection; label: string; enrolledOnly?: boolean }[] = [
    { key: "about", label: "About" },
    { key: "curriculum", label: "Curriculum" },
    { key: "coach", label: "Coach" },
    { key: "reviews", label: "Reviews" },
    { key: "content", label: "Content", enrolledOnly: true },
  ];

  const visibleSections = SECTIONS.filter((s) => !s.enrolledOnly || enrolled);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        {/* Hero gradient */}
        <LinearGradient
          colors={[program.gradientStart, program.gradientEnd]}
          start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <View style={[styles.heroNav, { paddingTop: Platform.OS === "web" ? 67 : insets.top }]}>
            <TouchableOpacity style={styles.heroBack} onPress={() => router.back()}>
              <Feather name="arrow-left" size={22} color="#fff" />
            </TouchableOpacity>
            {enrolled && (
              <View style={[styles.enrolledChip]}>
                <Feather name="check-circle" size={13} color="#22C55E" />
                <Text style={styles.enrolledChipText}>Enrolled</Text>
              </View>
            )}
          </View>
          <View style={styles.heroContent}>
            <View style={styles.heroCategoryRow}>
              <View style={styles.heroCategoryPill}>
                <Text style={styles.heroCategoryText}>{program.category}</Text>
              </View>
              <View style={styles.heroCategoryPill}>
                <Text style={styles.heroCategoryText}>{program.difficulty}</Text>
              </View>
            </View>
            <Text style={styles.heroTitle}>{program.title}</Text>
            <View style={styles.heroCoachRow}>
              <View style={styles.heroCoachAvatar}>
                <Text style={styles.heroCoachInitials}>
                  {program.coachName.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                </Text>
              </View>
              <Text style={styles.heroCoachName}>{program.coachName}</Text>
            </View>
            <View style={styles.heroStats}>
              <View style={styles.heroStat}>
                <Feather name="clock" size={14} color="rgba(255,255,255,0.8)" />
                <Text style={styles.heroStatText}>{program.durationWeeks} weeks</Text>
              </View>
              <View style={styles.heroStatDot} />
              <View style={styles.heroStat}>
                <Feather name="users" size={14} color="rgba(255,255,255,0.8)" />
                <Text style={styles.heroStatText}>{program.enrolledCount.toLocaleString("en-IN")} enrolled</Text>
              </View>
              <View style={styles.heroStatDot} />
              <View style={styles.heroStat}>
                <Ionicons name="star" size={13} color="#FCD34D" />
                <Text style={styles.heroStatText}>{program.rating} ({program.reviewCount})</Text>
              </View>
            </View>
          </View>
        </LinearGradient>

        {/* Progress banner for enrolled users */}
        {enrolled && enrollment && (
          <View style={[styles.progressBanner, { backgroundColor: colors.primary + "15", borderColor: colors.primary + "33" }]}>
            <Feather name="activity" size={14} color={colors.primary} />
            <Text style={[styles.progressBannerText, { color: colors.primary }]}>Your progress: {enrollment.progress}% complete</Text>
            <View style={[styles.progressBannerBar, { backgroundColor: colors.border }]}>
              <View style={[styles.progressBannerFill, { width: `${enrollment.progress}%`, backgroundColor: colors.primary }]} />
            </View>
          </View>
        )}

        {/* Section tabs */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.sectionTabs}>
          {visibleSections.map((s) => {
            const isActive = section === s.key;
            return (
              <TouchableOpacity
                key={s.key}
                style={[styles.sectionTab, isActive && { borderBottomColor: program.gradientStart, borderBottomWidth: 2.5 }]}
                onPress={() => setSection(s.key)}
              >
                <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
                  {s.key === "content" && (
                    <View style={[styles.contentTabDot, { backgroundColor: isActive ? program.gradientStart : colors.primary }]} />
                  )}
                  <Text style={[styles.sectionTabText, { color: isActive ? program.gradientStart : colors.mutedForeground }]}>
                    {s.label}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <View style={styles.sectionContent}>
          {/* ── About ── */}
          {section === "about" && (
            <View style={{ gap: 18 }}>
              <Text style={[styles.longDesc, { color: colors.foreground }]}>{program.longDesc}</Text>
              <View style={[styles.includedCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={[styles.includedTitle, { color: colors.foreground }]}>What's Included</Text>
                {program.included.map((item, i) => (
                  <View key={i} style={styles.includedItem}>
                    <View style={[styles.includedCheck, { backgroundColor: program.gradientStart }]}>
                      <Feather name="check" size={10} color="#fff" />
                    </View>
                    <Text style={[styles.includedText, { color: colors.foreground }]}>{item}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* ── Curriculum ── */}
          {section === "curriculum" && (
            <View style={{ gap: 12 }}>
              <Text style={[styles.subsectionTitle, { color: colors.foreground }]}>Program Schedule</Text>
              {program.curriculum.map((item, i) => (
                <View key={i} style={[styles.curriculumItem, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <View style={[styles.curriculumWeekBadge, { backgroundColor: program.gradientStart + "22" }]}>
                    <Text style={[styles.curriculumWeekText, { color: program.gradientStart }]}>{item.week}</Text>
                  </View>
                  <Text style={[styles.curriculumTitle, { color: colors.foreground }]}>{item.title}</Text>
                  <Text style={[styles.curriculumDesc, { color: colors.mutedForeground }]}>{item.desc}</Text>
                </View>
              ))}
            </View>
          )}

          {/* ── Coach ── */}
          {section === "coach" && (
            <View style={[styles.coachCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.coachCardTop}>
                <LinearGradient
                  colors={[program.gradientStart, program.gradientEnd]}
                  style={styles.coachCardAvatar}
                >
                  <Text style={styles.coachCardInitials}>
                    {program.coachName.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                  </Text>
                </LinearGradient>
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={[styles.coachCardName, { color: colors.foreground }]}>{program.coachName}</Text>
                  <Text style={[styles.coachCardSpec, { color: colors.mutedForeground }]}>{program.coachSpecialization}</Text>
                  <View style={styles.coachCardStats}>
                    <View style={styles.coachCardStat}>
                      <StarRating rating={program.coachRating} size={12} />
                      <Text style={[styles.coachCardStatText, { color: colors.mutedForeground }]}>{program.coachRating}</Text>
                    </View>
                    <Text style={[styles.coachCardStatText, { color: colors.mutedForeground }]}>·</Text>
                    <Text style={[styles.coachCardStatText, { color: colors.mutedForeground }]}>
                      {program.coachClients.toLocaleString("en-IN")} clients
                    </Text>
                  </View>
                </View>
              </View>
              <Text style={[styles.coachCardBio, { color: colors.foreground }]}>{program.coachBio}</Text>
            </View>
          )}

          {/* ── Reviews ── */}
          {section === "reviews" && (
            <View style={{ gap: 12 }}>
              <View style={styles.ratingOverview}>
                <Text style={[styles.ratingBig, { color: colors.foreground }]}>{program.rating.toFixed(1)}</Text>
                <View style={{ gap: 4 }}>
                  <StarRating rating={program.rating} size={18} />
                  <Text style={[styles.ratingCount, { color: colors.mutedForeground }]}>{program.reviewCount} reviews</Text>
                </View>
              </View>
              {program.reviews.map((r, i) => (
                <ReviewCard key={i} name={r.name} rating={r.rating} text={r.text} date={r.date} />
              ))}
            </View>
          )}

          {/* ── Content (LMS) ── */}
          {section === "content" && enrolled && (
            <LMSContentTab
              programId={program.id}
              gradientStart={program.gradientStart}
              gradientEnd={program.gradientEnd}
            />
          )}
        </View>
      </ScrollView>

      {/* Sticky bottom CTA */}
      <View style={[styles.stickyBottom, { backgroundColor: colors.card, borderTopColor: colors.border, paddingBottom: insets.bottom + 12 }]}>
        <View style={styles.stickyBottomInner}>
          <View>
            {program.price === 0 ? (
              <Text style={[styles.stickyPrice, { color: "#22C55E" }]}>Free</Text>
            ) : (
              <Text style={[styles.stickyPrice, { color: colors.foreground }]}>₹{program.price.toLocaleString("en-IN")}</Text>
            )}
            <Text style={[styles.stickyDuration, { color: colors.mutedForeground }]}>{program.durationWeeks} weeks</Text>
          </View>
          {enrolled ? (
            <TouchableOpacity
              style={[styles.enrollBtn, { backgroundColor: program.gradientStart }]}
              onPress={() => setSection("content")}
            >
              <Feather name="play-circle" size={18} color="#fff" />
              <Text style={styles.enrollBtnText}>View Content</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={[styles.enrollBtn, { backgroundColor: colors.primary }]} onPress={handleEnrollTap}>
              <Text style={styles.enrollBtnText}>Enroll Now</Text>
              <Feather name="arrow-right" size={18} color="#fff" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Consent Modal */}
      <Modal visible={showConsentModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.consentCard, { backgroundColor: colors.card }]}>
            <View style={[styles.consentIcon, { backgroundColor: "#3B82F622" }]}>
              <Feather name="shield" size={24} color="#3B82F6" />
            </View>
            <Text style={[styles.consentTitle, { color: colors.foreground }]}>Data Access Consent</Text>
            <Text style={[styles.consentSubtitle, { color: colors.mutedForeground }]}>
              By enrolling in {program.title}, you grant {program.coachName} access to:
            </Text>
            {["Your daily meal logs", "Weight & BMI records", "Symptom notes & progress photos"].map((item, i) => (
              <View key={i} style={styles.consentItem}>
                <View style={[styles.consentDot, { backgroundColor: "#3B82F6" }]} />
                <Text style={[styles.consentItemText, { color: colors.foreground }]}>{item}</Text>
              </View>
            ))}
            <View style={[styles.consentDateBox, { backgroundColor: colors.muted }]}>
              <Feather name="calendar" size={13} color={colors.mutedForeground} />
              <Text style={[styles.consentDateText, { color: colors.mutedForeground }]}>
                {formatDate(programStart)} — {formatDate(programEnd)}
              </Text>
            </View>
            <Text style={[styles.consentNote, { color: colors.mutedForeground }]}>
              This access is automatically removed when the program ends.
            </Text>
            <View style={styles.consentActions}>
              <TouchableOpacity style={[styles.consentCancelBtn, { borderColor: colors.border }]} onPress={() => setShowConsentModal(false)}>
                <Text style={[styles.consentCancelText, { color: colors.mutedForeground }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.consentConfirmBtn, { backgroundColor: colors.primary }]} onPress={handleConsentConfirm}>
                <Text style={styles.consentConfirmText}>Confirm & Enroll</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Payment Modal */}
      <Modal visible={showPaymentModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.paymentCard, { backgroundColor: colors.card }]}>
            <View style={styles.paymentHeader}>
              <Text style={[styles.paymentTitle, { color: colors.foreground }]}>Complete Enrollment</Text>
              <TouchableOpacity onPress={() => setShowPaymentModal(false)}>
                <Feather name="x" size={22} color={colors.mutedForeground} />
              </TouchableOpacity>
            </View>
            <View style={[styles.paymentProgram, { backgroundColor: colors.muted }]}>
              <View>
                <Text style={[styles.paymentProgramName, { color: colors.foreground }]}>{program.title}</Text>
                <Text style={[styles.paymentProgramMeta, { color: colors.mutedForeground }]}>{program.durationWeeks} weeks · {program.coachName}</Text>
              </View>
              <Text style={[styles.paymentAmount, { color: colors.foreground }]}>₹{program.price.toLocaleString("en-IN")}</Text>
            </View>
            <View style={{ gap: 10 }}>
              <TextInput
                style={[styles.payInput, { backgroundColor: colors.muted, borderColor: colors.border, color: colors.foreground }]}
                placeholder="Cardholder name" placeholderTextColor={colors.mutedForeground}
              />
              <TextInput
                style={[styles.payInput, { backgroundColor: colors.muted, borderColor: colors.border, color: colors.foreground }]}
                placeholder="Card number" placeholderTextColor={colors.mutedForeground} keyboardType="numeric"
              />
              <View style={{ flexDirection: "row", gap: 10 }}>
                <TextInput
                  style={[styles.payInputHalf, { backgroundColor: colors.muted, borderColor: colors.border, color: colors.foreground }]}
                  placeholder="MM/YY" placeholderTextColor={colors.mutedForeground}
                />
                <TextInput
                  style={[styles.payInputHalf, { backgroundColor: colors.muted, borderColor: colors.border, color: colors.foreground }]}
                  placeholder="CVV" placeholderTextColor={colors.mutedForeground} keyboardType="numeric" secureTextEntry
                />
              </View>
            </View>
            <View style={styles.razorpayBadge}>
              <Feather name="lock" size={12} color="#94A3B8" />
              <Text style={styles.razorpayText}>Secured by Razorpay</Text>
            </View>
            <TouchableOpacity
              style={[styles.payNowBtn, { backgroundColor: payProcessing ? colors.border : colors.primary }]}
              onPress={handlePayNow}
              disabled={payProcessing}
            >
              <Text style={styles.payNowText}>
                {payProcessing ? "Processing..." : `Pay ₹${program.price.toLocaleString("en-IN")}`}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <ConfettiBurst trigger={confettiTrigger} />

      {paySuccess && (
        <Animated.View style={[styles.successOverlay, { opacity: successOpacity }]} pointerEvents="none">
          <View style={[styles.successCard, { backgroundColor: colors.card }]}>
            <LinearGradient
              colors={[program.gradientStart, program.gradientEnd]}
              style={styles.successIcon}
            >
              <Feather name="check" size={32} color="#fff" />
            </LinearGradient>
            <Text style={[styles.successTitle, { color: colors.foreground }]}>You're enrolled!</Text>
            <Text style={[styles.successSub, { color: colors.mutedForeground }]}>
              Welcome to {program.title}. Your learning content is ready!
            </Text>
          </View>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  hero: { paddingBottom: 24 },
  heroNav: { paddingHorizontal: 16, paddingBottom: 8, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  heroBack: { width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(0,0,0,0.2)", alignItems: "center", justifyContent: "center" },
  enrolledChip: { flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: "rgba(255,255,255,0.9)", paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  enrolledChipText: { fontSize: 12, fontWeight: "700", color: "#22C55E" },
  heroContent: { paddingHorizontal: 20, gap: 10 },
  heroCategoryRow: { flexDirection: "row", gap: 8 },
  heroCategoryPill: { backgroundColor: "rgba(255,255,255,0.22)", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  heroCategoryText: { fontSize: 11, fontWeight: "700", color: "#fff" },
  heroTitle: { fontSize: 26, fontWeight: "900", color: "#fff", lineHeight: 32 },
  heroCoachRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  heroCoachAvatar: { width: 28, height: 28, borderRadius: 14, backgroundColor: "rgba(255,255,255,0.25)", alignItems: "center", justifyContent: "center" },
  heroCoachInitials: { fontSize: 11, fontWeight: "800", color: "#fff" },
  heroCoachName: { fontSize: 14, color: "rgba(255,255,255,0.9)", fontWeight: "600" },
  heroStats: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 8 },
  heroStat: { flexDirection: "row", alignItems: "center", gap: 4 },
  heroStatText: { fontSize: 12, color: "rgba(255,255,255,0.85)", fontWeight: "500" },
  heroStatDot: { width: 3, height: 3, borderRadius: 1.5, backgroundColor: "rgba(255,255,255,0.5)" },
  progressBanner: { margin: 16, marginBottom: 0, padding: 12, borderRadius: 12, borderWidth: 1, gap: 6 },
  progressBannerText: { fontSize: 13, fontWeight: "600" },
  progressBannerBar: { height: 6, borderRadius: 3, overflow: "hidden" },
  progressBannerFill: { height: "100%", borderRadius: 3 },
  sectionTabs: { paddingHorizontal: 16, paddingTop: 14, gap: 0 },
  sectionTab: { paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 2.5, borderBottomColor: "transparent" },
  sectionTabText: { fontSize: 14, fontWeight: "600" },
  contentTabDot: { width: 6, height: 6, borderRadius: 3 },
  sectionContent: { padding: 16, paddingTop: 14 },
  longDesc: { fontSize: 15, lineHeight: 24 },
  includedCard: { borderRadius: 14, borderWidth: 1, padding: 16, gap: 10 },
  includedTitle: { fontSize: 15, fontWeight: "700", marginBottom: 4 },
  includedItem: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  includedCheck: { width: 20, height: 20, borderRadius: 10, alignItems: "center", justifyContent: "center", marginTop: 1, flexShrink: 0 },
  includedText: { fontSize: 14, lineHeight: 21, flex: 1 },
  subsectionTitle: { fontSize: 16, fontWeight: "700" },
  curriculumItem: { borderRadius: 12, borderWidth: 1, padding: 14, gap: 6 },
  curriculumWeekBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, alignSelf: "flex-start" },
  curriculumWeekText: { fontSize: 11, fontWeight: "700" },
  curriculumTitle: { fontSize: 14, fontWeight: "700" },
  curriculumDesc: { fontSize: 13, lineHeight: 19 },
  coachCard: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 14 },
  coachCardTop: { flexDirection: "row", gap: 14, alignItems: "flex-start" },
  coachCardAvatar: { width: 60, height: 60, borderRadius: 30, alignItems: "center", justifyContent: "center" },
  coachCardInitials: { fontSize: 22, fontWeight: "800", color: "#fff" },
  coachCardName: { fontSize: 17, fontWeight: "700" },
  coachCardSpec: { fontSize: 13 },
  coachCardStats: { flexDirection: "row", alignItems: "center", gap: 6 },
  coachCardStat: { flexDirection: "row", alignItems: "center", gap: 4 },
  coachCardStatText: { fontSize: 12 },
  coachCardBio: { fontSize: 14, lineHeight: 22 },
  ratingOverview: { flexDirection: "row", alignItems: "center", gap: 16, marginBottom: 4 },
  ratingBig: { fontSize: 48, fontWeight: "900" },
  ratingCount: { fontSize: 13 },
  reviewCard: { borderRadius: 12, borderWidth: 1, padding: 14, gap: 10 },
  reviewHeader: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  reviewAvatar: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  reviewAvatarText: { fontSize: 14, fontWeight: "700" },
  reviewName: { fontSize: 13, fontWeight: "700" },
  reviewRatingRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 2 },
  reviewDate: { fontSize: 11 },
  reviewText: { fontSize: 14, lineHeight: 21 },

  // LMS styles
  lmsOverview: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 12, overflow: "hidden" },
  lmsOverviewHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  lmsOverviewTitle: { fontSize: 17, fontWeight: "800" },
  lmsOverviewSub: { fontSize: 12, marginTop: 3 },
  lmsCompletionCircle: { width: 60, height: 60, borderRadius: 30, borderWidth: 2, alignItems: "center", justifyContent: "center" },
  lmsCompletionPct: { fontSize: 16, fontWeight: "900" },
  lmsCompletionLabel: { fontSize: 9, fontWeight: "600", marginTop: -2 },
  lmsProgressTrack: { height: 6, borderRadius: 3, overflow: "hidden" },
  lmsProgressFill: { height: "100%", borderRadius: 3 },
  lmsQuickStats: { flexDirection: "row", gap: 16 },
  lmsQuickStat: { flexDirection: "row", alignItems: "center", gap: 5 },
  lmsQuickStatText: { fontSize: 12 },
  unlockNotice: { flexDirection: "row", alignItems: "flex-start", gap: 8, padding: 12, borderRadius: 10, borderWidth: 1 },
  unlockNoticeText: { fontSize: 12, lineHeight: 18, flex: 1, fontWeight: "500" },
  timelineConnector: { width: 2, height: 16, marginLeft: 20, borderRadius: 1 },

  // LMS Session Card
  lmsCard: { borderRadius: 16, borderWidth: 1, overflow: "hidden", flexDirection: "row" },
  lmsAccentBar: { width: 4 },
  lmsCardInner: { flex: 1, padding: 14, gap: 10 },
  lmsCardHeader: { flexDirection: "row", justifyContent: "space-between", gap: 10 },
  lmsCardHeaderLeft: { flex: 1, gap: 6 },
  lmsCardHeaderRight: { alignItems: "flex-end", gap: 4 },
  lmsCardBadgeRow: { flexDirection: "row", gap: 6, flexWrap: "wrap" },
  weekBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  weekBadgeText: { fontSize: 10, fontWeight: "700" },
  typeBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  typeBadgeText: { fontSize: 10, fontWeight: "700" },
  lmsSessionTitle: { fontSize: 15, fontWeight: "700", lineHeight: 21 },
  lmsMetaRow: { flexDirection: "row", alignItems: "center", gap: 5 },
  lmsMetaText: { fontSize: 11 },
  statusPill: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 20 },
  statusPillText: { fontSize: 11, fontWeight: "700" },
  lockCircle: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  lockedHint: { flexDirection: "row", alignItems: "flex-start", gap: 7, padding: 10, borderRadius: 10 },
  lockedHintText: { fontSize: 12, lineHeight: 18, flex: 1 },

  // LMS expanded content
  lmsExpandedContent: { gap: 14, paddingTop: 4 },
  videoPlayerWrapper: { borderRadius: 12, overflow: "hidden", gap: 10 },
  videoThumbnail: { height: 160, justifyContent: "center", alignItems: "center", position: "relative" },
  playButtonOuter: { width: 64, height: 64, borderRadius: 32, backgroundColor: "rgba(0,0,0,0.35)", alignItems: "center", justifyContent: "center" },
  playButtonInner: { width: 52, height: 52, borderRadius: 26, backgroundColor: "rgba(255,255,255,0.95)", alignItems: "center", justifyContent: "center" },
  durationBadge: { position: "absolute", bottom: 10, right: 10, flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: "rgba(0,0,0,0.55)", paddingHorizontal: 8, paddingVertical: 4, borderRadius: 20 },
  durationBadgeText: { fontSize: 11, fontWeight: "700", color: "#fff" },
  watchedOverlay: { position: "absolute", top: 10, left: 10 },
  watchedBadge: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: "#22C55E", paddingHorizontal: 8, paddingVertical: 4, borderRadius: 20 },
  watchedBadgeText: { fontSize: 11, fontWeight: "700", color: "#fff" },
  videoMeta: { paddingHorizontal: 2 },
  videoTitle: { fontSize: 14, fontWeight: "700" },
  videoSubtitle: { fontSize: 12, marginTop: 2 },

  // Notes
  notesCard: { borderRadius: 14, borderWidth: 1, overflow: "hidden" },
  notesTitleRow: { flexDirection: "row", alignItems: "center", gap: 10, padding: 14, paddingBottom: 10 },
  notesIcon: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  notesTitle: { fontSize: 15, fontWeight: "700" },
  notesSummary: { fontSize: 14, lineHeight: 22, paddingHorizontal: 14, paddingBottom: 14 },
  keyPointsSection: { borderTopWidth: 1, paddingHorizontal: 14, paddingTop: 12, paddingBottom: 14, gap: 10 },
  keyPointsLabel: { fontSize: 10, fontWeight: "700", letterSpacing: 0.8, marginBottom: 2 },
  keyPointRow: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  keyPointDot: { width: 6, height: 6, borderRadius: 3, marginTop: 7, flexShrink: 0 },
  keyPointText: { fontSize: 13, lineHeight: 20, flex: 1 },
  attachmentsSection: { borderTopWidth: 1, paddingHorizontal: 14, paddingTop: 12, paddingBottom: 14, gap: 8 },
  attachmentRow: { flexDirection: "row", alignItems: "center", gap: 10, padding: 10, borderRadius: 10, borderWidth: 1 },
  attachmentIcon: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  attachmentName: { fontSize: 13, fontWeight: "600" },
  attachmentSize: { fontSize: 11, marginTop: 1 },

  emptyLMS: { borderRadius: 14, borderWidth: 1, padding: 24, alignItems: "center", gap: 12 },
  emptyLMSText: { fontSize: 13, textAlign: "center", lineHeight: 20 },

  // Sticky bottom
  stickyBottom: { position: "absolute", bottom: 0, left: 0, right: 0, borderTopWidth: 1, paddingHorizontal: 16, paddingTop: 12 },
  stickyBottomInner: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  stickyPrice: { fontSize: 22, fontWeight: "800" },
  stickyDuration: { fontSize: 12, marginTop: 1 },
  enrollBtn: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 22, paddingVertical: 13, borderRadius: 14 },
  enrollBtnText: { fontSize: 15, fontWeight: "800", color: "#fff" },

  // Modals
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  consentCard: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, gap: 14 },
  consentIcon: { width: 56, height: 56, borderRadius: 28, alignItems: "center", justifyContent: "center", alignSelf: "center" },
  consentTitle: { fontSize: 20, fontWeight: "800", textAlign: "center" },
  consentSubtitle: { fontSize: 14, textAlign: "center" },
  consentItem: { flexDirection: "row", alignItems: "center", gap: 10 },
  consentDot: { width: 8, height: 8, borderRadius: 4 },
  consentItemText: { fontSize: 14 },
  consentDateBox: { flexDirection: "row", alignItems: "center", gap: 8, padding: 12, borderRadius: 10 },
  consentDateText: { fontSize: 13 },
  consentNote: { fontSize: 12, textAlign: "center" },
  consentActions: { flexDirection: "row", gap: 10, marginTop: 4 },
  consentCancelBtn: { flex: 1, paddingVertical: 13, borderRadius: 12, borderWidth: 1, alignItems: "center" },
  consentCancelText: { fontSize: 14, fontWeight: "600" },
  consentConfirmBtn: { flex: 2, paddingVertical: 13, borderRadius: 12, alignItems: "center" },
  consentConfirmText: { fontSize: 14, fontWeight: "700", color: "#fff" },
  paymentCard: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, gap: 16 },
  paymentHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  paymentTitle: { fontSize: 18, fontWeight: "800" },
  paymentProgram: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 14, borderRadius: 12 },
  paymentProgramName: { fontSize: 14, fontWeight: "700" },
  paymentProgramMeta: { fontSize: 12, marginTop: 2 },
  paymentAmount: { fontSize: 20, fontWeight: "800" },
  payInput: { padding: 13, borderRadius: 10, borderWidth: 1, fontSize: 15 },
  payInputHalf: { flex: 1, padding: 13, borderRadius: 10, borderWidth: 1, fontSize: 15 },
  razorpayBadge: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 },
  razorpayText: { fontSize: 12, color: "#94A3B8" },
  payNowBtn: { paddingVertical: 15, borderRadius: 14, alignItems: "center" },
  payNowText: { fontSize: 15, fontWeight: "800", color: "#fff" },
  successOverlay: { position: "absolute", inset: 0, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(0,0,0,0.4)" },
  successCard: { borderRadius: 24, padding: 32, alignItems: "center", gap: 14, marginHorizontal: 32 },
  successIcon: { width: 72, height: 72, borderRadius: 36, alignItems: "center", justifyContent: "center" },
  successTitle: { fontSize: 22, fontWeight: "800" },
  successSub: { fontSize: 14, textAlign: "center", lineHeight: 21 },
});
