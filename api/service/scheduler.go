package service

import (
	"context"
	"fmt"
	"strings"
	"time"

	"go.uber.org/zap"

	"github.com/maahdima/mwp/api/adaptor/mikrotik"
	"github.com/maahdima/mwp/api/common"
	"github.com/maahdima/mwp/api/utils"
	"github.com/maahdima/mwp/api/utils/httphelper"
)

type Scheduler struct {
	mikrotikAdaptor *mikrotik.Adaptor
	logger          *zap.Logger
}

func NewScheduler(mikrotikAdaptor *mikrotik.Adaptor) *Scheduler {
	return &Scheduler{
		mikrotikAdaptor: mikrotikAdaptor,
		logger:          zap.L().Named("SchedulerService"),
	}
}

func (s *Scheduler) ensureScheduler(schedulerID *string, peerID, peerName string, expireTime *string) (*string, error) {
	if expireTime == nil {
		return nil, nil
	}

	if schedulerID != nil && strings.TrimSpace(*schedulerID) != "" {
		err := s.updateScheduler(schedulerID, peerID, expireTime)
		if err == nil {
			return schedulerID, nil
		}

		if !httphelper.IsNotFound(err) && !mikrotikAlreadyExists(err) {
			s.logger.Error("failed to update scheduler for wireguard peer", zap.Error(err))
			return schedulerID, err
		}

		s.logger.Warn("scheduler could not be updated, using the named scheduler", zap.String("peer", peerName), zap.Error(err))
	}

	return s.createScheduler(peerID, peerName, expireTime)
}

func (s *Scheduler) createScheduler(peerID, peerName string, expireTime *string) (*string, error) {
	if expireTime == nil {
		return nil, nil
	}

	startDate, err := toMikrotikDate(expireTime)
	if err != nil {
		s.logger.Error("failed to convert expire date for scheduler", zap.Error(err))
		return nil, err
	}

	name := schedulerName(peerName)
	scheduler := mikrotik.Scheduler{
		Comment:   utils.Ptr(common.SchedulerComment + peerName),
		Name:      name,
		StartDate: startDate,
		StartTime: utils.Ptr(common.SchedulerStartTime),
		Interval:  utils.Ptr(common.SchedulerInterval),
		Policy:    utils.Ptr(common.SchedulerPolicy),
		OnEvent:   utils.Ptr(schedulerOnEvent(peerID)),
	}

	createdScheduler, err := s.mikrotikAdaptor.CreateScheduler(context.Background(), scheduler)
	if err == nil {
		return &createdScheduler.ID, nil
	}

	if !mikrotikAlreadyExists(err) {
		s.logger.Error("failed to create scheduler for wireguard peer", zap.Error(err))
		return nil, err
	}

	existing, findErr := s.findSchedulerByName(name)
	if findErr != nil {
		return nil, findErr
	}

	if existing == nil || strings.TrimSpace(existing.ID) == "" {
		s.logger.Error("scheduler name is taken but the scheduler was not found", zap.String("name", name), zap.Error(err))
		return nil, err
	}

	s.logger.Warn("reusing scheduler that already exists for this peer", zap.String("name", name), zap.String("schedulerID", existing.ID))
	return s.adoptScheduler(existing, peerID, expireTime)
}

func (s *Scheduler) adoptScheduler(existing *mikrotik.Scheduler, peerID string, expireTime *string) (*string, error) {
	id := existing.ID
	if err := s.updateScheduler(&id, peerID, expireTime); err != nil {
		return nil, err
	}

	if _, err := s.mikrotikAdaptor.UpdateScheduler(context.Background(), id, mikrotik.Scheduler{
		Disabled: "false",
	}); err != nil {
		s.logger.Warn("failed to enable existing scheduler", zap.String("schedulerID", id), zap.Error(err))
	}

	return &id, nil
}

func (s *Scheduler) findSchedulerByName(name string) (*mikrotik.Scheduler, error) {
	schedulers, err := s.mikrotikAdaptor.FetchSchedulers(context.Background())
	if err != nil {
		return nil, err
	}

	return findScheduler(schedulers, name), nil
}

func (s *Scheduler) updateScheduler(schedulerID *string, peerID string, expireTime *string) error {
	startDate, err := toMikrotikDate(expireTime)
	if err != nil {
		s.logger.Error("failed to convert expire date for scheduler", zap.Error(err))
		return err
	}

	scheduler := mikrotik.Scheduler{
		StartDate: startDate,
		StartTime: utils.Ptr(common.SchedulerStartTime),
		OnEvent:   utils.Ptr(schedulerOnEvent(peerID)),
	}

	_, err = s.mikrotikAdaptor.UpdateScheduler(context.Background(), *schedulerID, scheduler)
	if err != nil {
		s.logger.Error("failed to update scheduler for wireguard peer", zap.String("schedulerID", *schedulerID), zap.Error(err))
		return err
	}

	return nil
}

func (s *Scheduler) deleteScheduler(schedulerID *string) error {
	if schedulerID == nil || *schedulerID == "" {
		return nil
	}

	err := s.mikrotikAdaptor.DeleteScheduler(context.Background(), *schedulerID)
	if err != nil {
		if httphelper.IsNotFound(err) {
			s.logger.Warn("scheduler already deleted", zap.String("schedulerID", *schedulerID))
			return nil
		}
		s.logger.Error("failed to delete scheduler", zap.String("schedulerID", *schedulerID), zap.Error(err))
		return err
	}

	return nil
}

func schedulerOnEvent(peerID string) string {
	return fmt.Sprintf(common.SchedulerEvent, peerID)
}

func schedulerName(peerName string) string {
	return common.SchedulerName + peerName
}

func mikrotikAlreadyExists(err error) bool {
	if err == nil {
		return false
	}

	return strings.Contains(strings.ToLower(err.Error()), "already exists")
}

func findScheduler(schedulers []mikrotik.Scheduler, name string) *mikrotik.Scheduler {
	for i := range schedulers {
		if schedulers[i].Name == name {
			return &schedulers[i]
		}
	}

	return nil
}

func toMikrotikDate(isoDate *string) (*string, error) {
	if isoDate == nil {
		return nil, nil
	}

	raw := strings.TrimSpace(*isoDate)
	if raw == "" {
		return nil, fmt.Errorf("expire date is empty")
	}

	parsed, err := time.Parse("2006-01-02", raw)
	if err != nil {
		return nil, fmt.Errorf("invalid expire date %q: %w", raw, err)
	}

	return utils.Ptr(strings.ToLower(parsed.Format("Jan/02/2006"))), nil
}
